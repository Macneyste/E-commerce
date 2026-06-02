import { AppError } from "../utils/AppError.js";

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for developers
  console.error("Error Caught in Handler:", err);

  // Mongoose bad ObjectId CastError
  if (err.name === "CastError") {
    error.message = `Resource not found with id of ${err.value}`;
    error.statusCode = 404;
  }

  // Mongoose duplicate key error (MongoDB error 11000)
  if (err.code === 11000) {
    error.message = "Email already exists. Please use a different email address or log in.";
    error.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    error.message = Object.values(err.errors).map((val) => val.message).join(", ");
    error.statusCode = 400;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    error.message = "Invalid token. Please log in again.";
    error.statusCode = 401;
  }
  if (err.name === "TokenExpiredError") {
    error.message = "Your token has expired. Please log in again.";
    error.statusCode = 401;
  }

  const statusCode = error.statusCode || err.statusCode || 500;
  res.status(statusCode).json({
    status: error.status || err.status || "error",
    message: error.message || "Internal server error"
  });
};
