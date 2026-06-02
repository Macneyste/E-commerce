import { z } from "zod";
import { AppError } from "../utils/AppError.js";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    )
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const updateProfileSchema = z
  .object({
    name: z.string().min(2).max(50).optional(),
    phone: z
      .string()
      .regex(/^[+]?[\d\s\-]{7,15}$/, "Invalid phone number")
      .optional()
      .or(z.literal("")),
    currentPassword: z.string().min(8).optional().or(z.literal("")),
    newPassword: z
      .string()
      .min(8)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, "Password must have uppercase, lowercase, number and symbol")
      .optional()
      .or(z.literal(""))
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    { message: "Current password is required to set a new password", path: ["currentPassword"] }
  );

export const validate =
  (schema) =>
  (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError(result.error.issues[0]?.message || "Invalid input", 400));
    }
    req.body = result.data;
    return next();
  };
