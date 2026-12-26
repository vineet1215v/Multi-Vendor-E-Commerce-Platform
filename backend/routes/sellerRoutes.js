import express from "express";
import { z } from "zod";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { emitToUser } from "../sockets/socketServer.js";
import { createAndEmitNotification } from "./notificationRoutes.js";

const router = express.Router();
const idParams = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID") }).strict();
const statusSchema = z.object({
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"])
}).strict();

router.use(authMiddleware);
router.use(authorize("seller", "admin"));

router.get("/dashboard", async (req, res, next) => {
  try {
    const sellerFilter =
      req.user.role === "admin"
        ? {}
        : { seller: new mongoose.Types.ObjectId(req.user.userId) };

    const [totalProducts, lowStockProducts, outOfStockProducts, orderCount] = await Promise.all([
      Product.countDocuments(sellerFilter),
      Product.countDocuments({ ...sellerFilter, stock: { $gt: 0, $lte: 10 } }),
      Product.countDocuments({ ...sellerFilter, stock: 0 }),
      Order.countDocuments()
    ]);

    return sendSuccess(res, {
      message: "Seller dashboard metrics fetched",
      data: {
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
        totalOrders: orderCount
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/products", async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { seller: req.user.userId };
    const products = await Product.find(filter)
      .populate("seller", "name email")
      .sort({ createdAt: -1 })
      .lean();
    return sendSuccess(res, {
      message: "Seller products fetched",
      data: products,
      meta: { count: products.length }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/orders", async (req, res, next) => {
  try {
    const sellerProductIds =
      req.user.role === "admin"
        ? null
        : (await Product.find({ seller: req.user.userId }).select("_id").lean()).map((p) => p._id);

    const filter = sellerProductIds ? { "items.product": { $in: sellerProductIds } } : {};
    const orders = await Order.find(filter)
      .populate("customer", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, {
      message: "Seller orders fetched",
      data: orders,
      meta: { count: orders.length }
    });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  "/orders/:id/status",
  validate(idParams, "params"),
  validate(statusSchema),
  async (req, res, next) => {
    try {
      const order = await Order.findByIdAndUpdate(
        req.validatedParams.id,
        { $set: { status: req.body.status } },
        { returnDocument: "after" }
      );
      if (!order) throw new AppError("Order not found", 404);

      emitToUser(order.customer.toString(), "order:statusUpdated", {
        orderId: order._id,
        status: order.status
      });
      await createAndEmitNotification({
        recipient: order.customer,
        type: "order",
        title: `Order ${order.status}`,
        message: `Your order #${order._id.toString().slice(-6).toUpperCase()} is now ${order.status}.`,
        relatedType: "Order",
        relatedId: order._id
      });

      return sendSuccess(res, { message: "Order status updated", data: order });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
