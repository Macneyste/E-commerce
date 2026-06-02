import { Order } from "../models/Order.js";
import { Product, DeletedProduct } from "../models/Product.js";
import { User } from "../models/User.js";
import { Cart } from "../models/Cart.js";
import { productTemplates } from "../data/productTemplates.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const dashboardStats = asyncHandler(async (req, res) => {
  const [users, products, orders, activeUsers, suspendedUsers, adminUsers, revenueResult] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ status: "active" }),
    User.countDocuments({ status: "suspended" }),
    User.countDocuments({ role: "admin" }),
    Order.aggregate([{ $group: { _id: null, totalRevenue: { $sum: "$total" } } }])
  ]);

  res.json({
    users,
    products,
    orders,
    activeUsers,
    suspendedUsers,
    adminUsers,
    revenue: Number(revenueResult[0]?.totalRevenue || 0)
  });
});

export const seedTemplateProducts = asyncHandler(async (req, res) => {
  const deletedSlugs = await DeletedProduct.find().distinct("slug");
  const filteredTemplates = productTemplates.filter((t) => !deletedSlugs.includes(t.slug));

  if (filteredTemplates.length === 0) {
    return res.json({
      message: "No new templates to seed. (All deleted templates are preserved as deleted).",
      total: 0,
      inserted: 0,
      updated: 0
    });
  }

  const operations = filteredTemplates.map((template) => ({
    updateOne: {
      filter: { slug: template.slug },
      update: { $set: template },
      upsert: true
    }
  }));

  const result = await Product.bulkWrite(operations);
  const upserted = result.upsertedCount || 0;
  const modified = result.modifiedCount || 0;

  res.json({
    message: `Seed complete: ${upserted} inserted, ${modified} updated.`,
    total: filteredTemplates.length,
    inserted: upserted,
    updated: modified
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("name email role status createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const items = users.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt
  }));

  res.json({
    items,
    meta: {
      total: items.length,
      active: items.filter((user) => user.status === "active").length,
      suspended: items.filter((user) => user.status === "suspended").length,
      admins: items.filter((user) => user.role === "admin").length
    }
  });
});

export const updateUser = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;
  const updates = {};
  const allowedRoles = ["user", "admin", "vendor"];
  const allowedStatuses = ["active", "suspended"];

  if (req.body.role !== undefined) {
    if (!allowedRoles.includes(req.body.role)) {
      return next(new AppError("Invalid user role", 400));
    }
    updates.role = req.body.role;
  }

  if (req.body.status !== undefined) {
    if (!allowedStatuses.includes(req.body.status)) {
      return next(new AppError("Invalid user status", 400));
    }
    updates.status = req.body.status;
  }

  if (!Object.keys(updates).length) {
    return next(new AppError("No valid user updates were provided", 400));
  }

  if (req.user._id.toString() === userId) {
    return next(new AppError("You cannot edit your own admin access from this screen.", 400));
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true
  }).select("name email role status createdAt");

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt
    }
  });
});

export const deleteUser = asyncHandler(async (req, res, next) => {
  const { userId } = req.params;
  
  if (req.user._id.toString() === userId) {
    return next(new AppError("You cannot delete your own account from this screen.", 400));
  }
  
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  // Cleanup: Delete the user's shopping cart
  await Cart.deleteOne({ user: userId });
  
  res.status(204).send();
});
