import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password is too long")
}).strict();

export const loginSchema = z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email"),

    password: z
      .string()
      .min(1, "Password is required")
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address")
});

export const resetPasswordSchema = z.object({
  
    token: z.string().min(1, "Reset token is required"),

    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password is too long")
  })