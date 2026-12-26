import express from "express";
import { z } from "zod";
import Coupon from "../models/Coupon.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { roundINR } from "../utils/financialCalculator.js";

const router = express.Router();

const createCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(32),
  description: z.string().trim().max(240).optional(),
  discountType: z.enum(["percentage", "fixed"]),
  value: z.number().positive(),
  minOrderValue: z.number().min(0).optional(),
  maxDiscount: z.number().min(0).nullable().optional(),
  usageLimit: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().datetime()
}).strict();

const validateCouponSchema = z.object({
  code: z.string().trim().toUpperCase().min(1),
  subtotal: z.number().positive()
}).strict();

router.post("/validate", authMiddleware, validate(validateCouponSchema), async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (!coupon) throw new AppError("Invalid or inactive coupon code", 404);
    if (coupon.expiresAt <= new Date()) throw new AppError("Coupon has expired", 400);
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError("Coupon usage limit reached", 400);
    }
    if (subtotal < coupon.minOrderValue) {
      throw new AppError(`Minimum order value of ₹${coupon.minOrderValue} required`, 400);
    }

    let discount =
      coupon.discountType === "percentage"
        ? (subtotal * coupon.value) / 100
        : coupon.value;
    if (coupon.maxDiscount != null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
    discount = roundINR(Math.min(discount, subtotal));

    return sendSuccess(res, {
      message: "Coupon is valid",
      data: { code: coupon.code, discountType: coupon.discountType, discount }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/", authMiddleware, authorize("admin"), async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Coupons fetched", data: coupons });
  } catch (err) {
    return next(err);
  }
});

router.post("/", authMiddleware, authorize("admin"), validate(createCouponSchema), async (req, res, next) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      expiresAt: new Date(req.body.expiresAt)
    });
    return sendSuccess(res, { statusCode: 201, message: "Coupon created", data: coupon });
  } catch (err) {
    return next(err);
  }
});

export default router;
