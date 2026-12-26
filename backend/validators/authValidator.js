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
  }).strict();

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address")
}).strict();

export const resetPasswordSchema = z.object({
    token: z.string().min(1, "Reset token is required"),

    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password is too long")
  }).strict();

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required")
}).strict();

export const requestOtpSchema = z.object({
  email: z.string().trim().email("Please provide a valid email"),
  purpose: z.enum(["login", "email_verification"]).optional().default("login")
}).strict();

export const verifyOtpSchema = z.object({
  email: z.string().trim().email("Please provide a valid email"),
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a 6-digit number"),
  purpose: z.enum(["login", "email_verification"]).optional().default("login")
}).strict();

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Please provide a valid email")
}).strict();