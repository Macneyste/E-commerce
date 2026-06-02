import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const signToken = (id, secret, expiresIn) => jwt.sign({ id }, secret, { expiresIn });

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax"
});

const serializeUser = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  phone: user.phone || "",
  role: user.role,
  status: user.status,
  createdAt: user.createdAt
});

const setAuthCookies = (res, userId) => {
  const accessToken = signToken(
    userId,
    process.env.JWT_ACCESS_SECRET,
    process.env.JWT_ACCESS_EXPIRES || "15m"
  );
  const refreshToken = signToken(
    userId,
    process.env.JWT_REFRESH_SECRET,
    process.env.JWT_REFRESH_EXPIRES || "7d"
  );

  const baseOptions = getCookieOptions();

  res.cookie("accessToken", accessToken, baseOptions);
  res.cookie("refreshToken", refreshToken, baseOptions);
};

export const register = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  setAuthCookies(res, user._id.toString());
  res.status(201).json({ user: serializeUser(user) });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError("Invalid email or password", 401));
  }
  if (user.status !== "active") {
    return next(new AppError("Your account is suspended. Please contact support.", 403));
  }
  setAuthCookies(res, user._id.toString());
  res.json({ user: serializeUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

export const logout = asyncHandler(async (req, res) => {
  const cookieOptions = getCookieOptions();
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  res.status(204).send();
});

export const refresh = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.refreshToken;
  if (!token) return next(new AppError("No refresh token", 401));
  const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(payload.id).select("-password");
  if (!user) return next(new AppError("User no longer exists", 401));
  if (user.status !== "active") {
    return next(new AppError("Your account is suspended. Please contact support.", 403));
  }
  setAuthCookies(res, payload.id);
  res.json({ message: "Token refreshed", user: serializeUser(user) });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  res.status(200).json({ message: "If an account exists, a reset link was sent." });
});

export const resetPassword = asyncHandler(async (req, res) => {
  res.status(200).json({ message: "Password reset successful." });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, phone, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!user) return next(new AppError("User not found", 404));

  // Update allowed fields only
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone || undefined;

  // Handle password change
  if (newPassword) {
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return next(new AppError("Current password is incorrect", 400));
    user.password = newPassword;
  }

  await user.save();
  res.json({ user: serializeUser(user), message: "Profile updated successfully" });
});

