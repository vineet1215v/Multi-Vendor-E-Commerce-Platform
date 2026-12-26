import express from "express";
import { z } from "zod";
import Review from "../models/Review.js";
import Order from "../models/Order.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const productParam = z.object({ productId: mongoId }).strict();
const idParam = z.object({ id: mongoId }).strict();

const createReviewSchema = z.object({
  productId: mongoId,
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1500)
}).strict();

router.get("/product/:productId", validate(productParam, "params"), async (req, res, next) => {
  try {
    const reviews = await Review.find({
      product: req.validatedParams.productId,
      status: "published"
    })
      .populate("customer", "name")
      .sort({ createdAt: -1 })
      .lean();
    return sendSuccess(res, {
      message: "Reviews fetched successfully",
      data: reviews,
      meta: { count: reviews.length }
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/", authMiddleware, validate(createReviewSchema), async (req, res, next) => {
  try {
    const { productId, rating, title, comment } = req.body;
    const deliveredOrder = await Order.findOne({
      customer: req.user.userId,
      "items.product": productId,
      status: "delivered"
    });

    const review = await Review.create({
      product: productId,
      customer: req.user.userId,
      rating,
      title,
      comment,
      isVerifiedPurchase: Boolean(deliveredOrder)
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: "Review submitted successfully",
      data: review
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", authMiddleware, validate(idParam, "params"), async (req, res, next) => {
  try {
    const review = await Review.findById(req.validatedParams.id);
    if (!review) throw new AppError("Review not found", 404);
    if (req.user.role !== "admin" && review.customer.toString() !== req.user.userId) {
      throw new AppError("You are not authorized to delete this review", 403);
    }
    await review.deleteOne();
    return sendSuccess(res, { message: "Review deleted successfully", data: review });
  } catch (err) {
    return next(err);
  }
});

export default router;
