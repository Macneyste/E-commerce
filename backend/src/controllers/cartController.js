import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json(cart);
});

export const addCartItem = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return next(new AppError("Quantity must be a positive integer", 400));
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== "active") {
    return next(new AppError("Product not found or not active", 404));
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId);
  
  const newQuantity = existing ? existing.quantity + quantity : quantity;
  if (product.quantity < newQuantity) {
    return next(new AppError("Not enough stock available", 400));
  }

  if (existing) {
    existing.quantity = newQuantity;
    // update price in case it changed
    existing.unitPrice = product.price; 
  } else {
    cart.items.push({ product: product._id, quantity, unitPrice: product.price });
  }
  
  await cart.save();
  res.status(201).json(cart);
});

export const updateCartItem = asyncHandler(async (req, res, next) => {
  const { quantity } = req.body;
  
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return next(new AppError("Quantity must be a positive integer", 400));
  }

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  
  if (!item) {
    return next(new AppError("Item not found in cart", 404));
  }

  const product = await Product.findById(item.product);
  if (!product || product.status !== "active") {
     return next(new AppError("Product no longer available", 400));
  }

  if (product.quantity < quantity) {
    return next(new AppError("Not enough stock available", 400));
  }

  item.quantity = quantity;
  item.unitPrice = product.price; // sync price
  
  await cart.save();
  res.json(cart);
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
  await cart.save();
  res.status(204).send();
});
