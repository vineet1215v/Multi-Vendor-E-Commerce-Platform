import express from "express";
import { z } from "zod";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const productParam = z.object({ productId: mongoId }).strict();

router.use(authMiddleware);

router.get("/", async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user.userId })
      .populate("products", "name price discountedPrice brand category stock isActive");
    return sendSuccess(res, {
      message: "Wishlist fetched successfully",
      data: wishlist?.products || []
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/:productId", validate(productParam, "params"), async (req, res, next) => {
  try {
    const product = await Product.findById(req.validatedParams.productId);
    if (!product) throw new AppError("Product not found", 404);

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user.userId },
      { $addToSet: { products: product._id } },
      { upsert: true, returnDocument: "after" }
    ).populate("products", "name price discountedPrice brand category stock isActive");

    return sendSuccess(res, {
      statusCode: 201,
      message: "Product added to wishlist",
      data: wishlist.products
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:productId", validate(productParam, "params"), async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user.userId },
      { $pull: { products: req.validatedParams.productId } },
      { returnDocument: "after" }
    ).populate("products", "name price discountedPrice brand category stock isActive");

    return sendSuccess(res, {
      message: "Product removed from wishlist",
      data: wishlist?.products || []
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
