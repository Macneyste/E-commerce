import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { Product } from "../models/Product.js";

export const createOrder = asyncHandler(async (req, res, next) => {
  let cartItems = [];

  // ── 1. Accept items from request body (frontend Redux cart) ──
  if (req.body.items && Array.isArray(req.body.items) && req.body.items.length > 0) {
    cartItems = req.body.items.map((i) => ({
      productId: i.productId || i.product || i.id,
      quantity: Number(i.quantity) || 1
    }));
  } else {
    // Fallback: read from database Cart collection
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (cart && cart.items.length > 0) {
      cartItems = cart.items.map((i) => ({
        productId: i.product._id,
        quantity: i.quantity
      }));
    }
  }

  if (cartItems.length === 0) {
    return next(new AppError("Cart is empty", 400));
  }

  // ── 2. Validate products & build order items ──
  const items = [];
  let subtotal = 0;

  for (const cartItem of cartItems) {
    const product = await Product.findById(cartItem.productId);

    if (!product || product.status !== "active") {
      return next(new AppError(`Product is no longer available`, 400));
    }

    if (product.quantity < cartItem.quantity) {
      return next(new AppError(`Not enough stock for ${product.name}`, 400));
    }

    items.push({
      product: product._id,
      name: product.name,
      quantity: cartItem.quantity,
      price: product.price
    });

    subtotal += cartItem.quantity * product.price;
  }

  // ── 3. Calculate totals ──
  const tax = Number((subtotal * 0.1).toFixed(2));
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = Number((subtotal + tax + shipping).toFixed(2));

  // ── 4. Create the order ──
  const order = await Order.create({
    orderNumber: `ORD-${Date.now()}`,
    user: req.user._id,
    items,
    subtotal,
    tax,
    shipping,
    total,
    shippingAddress: req.body.shippingAddress || {},
    paymentStatus: "paid",
    orderStatus: "confirmed"
  });

  // ── 5. Decrement stock ──
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { quantity: -item.quantity } });
  }

  // ── 6. Clear the database cart if it exists ──
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

  res.status(201).json(order);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

export const stripeWebhook = asyncHandler(async (req, res) => {
  res.status(200).json({ received: true });
});

export const getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return next(new AppError("Order not found", 404));
  
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    return next(new AppError("Not authorized to view this order", 403));
  }
  res.json(order);
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return next(new AppError("Order not found", 404));
  
  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  
  await order.save();
  res.json(order);
});
