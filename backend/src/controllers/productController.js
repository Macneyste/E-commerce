import { Product, DeletedProduct } from "../models/Product.js";
import { Cart } from "../models/Cart.js";
import { productTemplates } from "../data/productTemplates.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * GET /products
 * Query params:
 *   search    – text search (name / description / category)
 *   category  – exact category match (case-insensitive)
 *   minPrice  – minimum price filter
 *   maxPrice  – maximum price filter
 *   onSale    – "true"  → only products where comparePrice > price
 *   sortBy    – price_asc | price_desc | discount | rating | name | newest (default)
 *   page      – page number (default 1)
 *   limit     – items per page (default 12, max 40)
 */
export const listProducts = asyncHandler(async (req, res) => {
  // ── 1. Seeding is managed manually or via scripts to support true deletion ──

  // ── 2. Build query filter ────────────────────────────────────
  const filter = { status: "active" };

  // Text search — name OR description OR category (regex, case-insensitive)
  if (req.query.search?.trim()) {
    const re = new RegExp(req.query.search.trim(), "i");
    filter.$or = [{ name: re }, { description: re }, { category: re }];
  }

  // Category (case-insensitive exact match)
  if (req.query.category && req.query.category.toLowerCase() !== "all") {
    filter.category = new RegExp(`^${req.query.category.trim()}$`, "i");
  }

  // Price range
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }

  // On sale — comparePrice must exist and be greater than price
  if (req.query.onSale === "true") {
    filter.$expr = { $gt: ["$comparePrice", "$price"] };
    filter.comparePrice = { $exists: true, $ne: null };
  }

  // ── 3. Sort ──────────────────────────────────────────────────
  let sortStage = { createdAt: -1 }; // default: newest first
  switch (req.query.sortBy) {
    case "price_asc":   sortStage = { price: 1 };                    break;
    case "price_desc":  sortStage = { price: -1 };                   break;
    case "rating":      sortStage = { "ratings.average": -1 };       break;
    case "name":        sortStage = { name: 1 };                     break;
    case "newest":      sortStage = { createdAt: -1 };               break;
    // "discount" — handled via aggregation below
  }

  // ── 4. Pagination ────────────────────────────────────────────
  const page  = Math.max(1, Number(req.query.page  || 1));
  const limit = Math.min(40, Math.max(1, Number(req.query.limit || 12)));
  const skip  = (page - 1) * limit;

  // ── 5. Execute ───────────────────────────────────────────────
  let items;
  let total;

  if (req.query.sortBy === "discount") {
    // Sort by discount % via aggregation
    const agg = await Product.aggregate([
      { $match: filter },
      {
        $addFields: {
          discountPct: {
            $cond: [
              { $and: [{ $ifNull: ["$comparePrice", false] }, { $gt: ["$comparePrice", "$price"] }] },
              { $multiply: [{ $divide: [{ $subtract: ["$comparePrice", "$price"] }, "$comparePrice"] }, 100] },
              0
            ]
          }
        }
      },
      { $sort: { discountPct: -1 } },
      {
        $facet: {
          meta:  [{ $count: "total" }],
          items: [{ $skip: skip }, { $limit: limit }]
        }
      }
    ]);
    items = agg[0]?.items || [];
    total = agg[0]?.meta[0]?.total || 0;
  } else {
    [items, total] = await Promise.all([
      Product.find(filter).sort(sortStage).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter)
    ]);
  }

  res.json({
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    }
  });
});

export const getProductById = asyncHandler(async (req, res, next) => {
  const item = await Product.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ message: "Product not found" });
  res.json(item);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

export const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

export const deleteProduct = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const product = await Product.findByIdAndDelete(id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  // Record that this product slug was deleted so seeding won't recreate it
  if (product.slug) {
    await DeletedProduct.create({ slug: product.slug }).catch(() => {});
  }

  // Cleanup: Remove this product from all active shopping carts
  await Cart.updateMany(
    { "items.product": id },
    { $pull: { items: { product: id } } }
  );

  res.status(204).send();
});
