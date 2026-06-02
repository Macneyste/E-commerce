import { AppError } from "../utils/AppError.js";

export const verifyCsrfToken = (req, res, next) => {
  const token = req.headers["x-csrf-token"];
  const cookieToken = req.cookies?.csrfToken;
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (!token || !cookieToken || token !== cookieToken) {
    return next(new AppError("Invalid CSRF token", 403));
  }
  return next();
};
