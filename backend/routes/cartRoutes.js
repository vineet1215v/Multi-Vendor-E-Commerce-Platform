import express from "express";
import { z } from "zod";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { calculateCheckoutTotals, getEffectiveUnitPrice } from "../utils/financialCalculator.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");

const addItemSchema = z.object({
  productId: mongoId,
  quantity: z.number().int().min(1).max(100),
  color: z.string().trim().max(40).optional().default(""),
  size: z.string().trim().max(10).optional().default("")
}).strict();

const updateQtySchema = z.object({
  quantity: z.number().int().min(1).max(100)
}).strict();

const productParam = z.object({ productId: mongoId }).strict();

const formatCartResponse = (cart) => {
  const items = (cart?.items || []).filter((i) => i.product);
  const subtotal = items.reduce(
    (sum, item) => sum + getEffectiveUnitPrice(item.product) * item.quantity,
    0
  );
  const totals = calculateCheckoutTotals({ subtotal });
  return {
    items: items.map((item) => ({
      productId: item.product._id,
      name: item.product.name,
      seller: item.seller,
      unitPrice: getEffectiveUnitPrice(item.product),
      mrp: item.product.price,
      stock: item.product.stock,
      quantity: item.quantity,
      color: item.color,
      size: item.size
    })),
    totals
  };
};

router.use(authMiddleware);

router.get("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.userId })
      .populate("items.product", "name price discountedPrice stock isActive");
    return sendSuccess(res, {
      message: "Cart fetched successfully",
      data: formatCartResponse(cart)
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/items", validate(addItemSchema), async (req, res, next) => {
  try {
    const { productId, quantity, color, size } = req.body;
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) throw new AppError("Product not found or unavailable", 404);
    if (product.stock < quantity) throw new AppError("Insufficient stock available", 409);

    let cart = await Cart.findOne({ user: req.user.userId });
    if (!cart) {
      cart = await Cart.create({
        user: req.user.userId,
        items: [{ product: product._id, seller: product.seller, quantity, color, size }]
      });
    } else {
      const existing = cart.items.find(
        (i) => i.product.toString() === productId && i.color === color && i.size === size
      );
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > product.stock) throw new AppError("Requested quantity exceeds stock", 409);
        existing.quantity = nextQty;
      } else {
        cart.items.push({ product: product._id, seller: product.seller, quantity, color, size });
      }
      await cart.save();
    }

    const populated = await Cart.findById(cart._id)
      .populate("items.product", "name price discountedPrice stock isActive");
    return sendSuccess(res, {
      statusCode: 201,
      message: "Item added to cart",
      data: formatCartResponse(populated)
    });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  "/items/:productId",
  validate(productParam, "params"),
  validate(updateQtySchema),
  async (req, res, next) => {
    try {
      const product = await Product.findOne({ _id: req.validatedParams.productId, isActive: true });
      if (!product) throw new AppError("Product not found or unavailable", 404);
      if (product.stock < req.body.quantity) throw new AppError("Insufficient stock available", 409);

      const cart = await Cart.findOne({ user: req.user.userId });
      const item = cart?.items.find((i) => i.product.toString() === req.validatedParams.productId);
      if (!item) throw new AppError("Item not found in cart", 404);

      item.quantity = req.body.quantity;
      await cart.save();

      const populated = await Cart.findById(cart._id)
        .populate("items.product", "name price discountedPrice stock isActive");
      return sendSuccess(res, {
        message: "Cart updated successfully",
        data: formatCartResponse(populated)
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete("/items/:productId", validate(productParam, "params"), async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user.userId },
      { $pull: { items: { product: req.validatedParams.productId } } },
      { returnDocument: "after" }
    ).populate("items.product", "name price discountedPrice stock isActive");

    return sendSuccess(res, {
      message: "Item removed from cart",
      data: formatCartResponse(cart)
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user.userId }, { $set: { items: [] } });
    return sendSuccess(res, { message: "Cart cleared", data: formatCartResponse(null) });
  } catch (err) {
    return next(err);
  }
});

export default router;
