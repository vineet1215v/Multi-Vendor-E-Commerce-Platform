import express from "express";
import { z } from "zod";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import AuditLog from "../models/AuditLog.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { recordAudit } from "../services/auditService.js";
import { syncExternalProducts } from "../services/externalCatalogService.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const idParams = z.object({ id: mongoId }).strict();
const productStatusSchema = z.object({
  status: z.enum(["draft", "active", "archived"]),
  isActive: z.boolean().optional()
}).strict();

router.use(authMiddleware);
router.use(authorize("admin"));

router.get("/dashboard", async (req, res, next) => {
  try {
    const [totalUsers, totalSellers, totalProducts, totalOrders, revenueAgg] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "seller" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
      ])
    ]);

    return sendSuccess(res, {
      message: "Admin dashboard metrics fetched",
      data: {
        totalUsers,
        totalSellers,
        totalProducts,
        totalOrders,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().select("name email role isEmailVerified createdAt").sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Users fetched", data: users, meta: { count: users.length } });
  } catch (err) {
    return next(err);
  }
});

router.get("/sellers", async (req, res, next) => {
  try {
    const sellers = await User.find({ role: "seller" }).select("name email role isEmailVerified createdAt").sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Sellers fetched", data: sellers, meta: { count: sellers.length } });
  } catch (err) {
    return next(err);
  }
});

router.get("/orders", async (req, res, next) => {
  try {
    const orders = await Order.find().populate("customer", "name email").sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Orders fetched", data: orders, meta: { count: orders.length } });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  "/products/:id/status",
  validate(idParams, "params"),
  validate(productStatusSchema),
  async (req, res, next) => {
    try {
      const updates = {
        status: req.body.status,
        isActive: req.body.isActive ?? req.body.status === "active"
      };
      const product = await Product.findByIdAndUpdate(
        req.validatedParams.id,
        { $set: updates },
        { returnDocument: "after" }
      );
      if (!product) throw new AppError("Product not found", 404);

      await recordAudit({
        actor: req.user.userId,
        actorRole: req.user.role,
        action: "PRODUCT_MODERATED",
        resourceType: "Product",
        resourceId: product._id,
        metadata: updates,
        ip: req.ip
      });

      return sendSuccess(res, { message: "Product status updated", data: product });
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/audit-logs", async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    return sendSuccess(res, { message: "Audit logs fetched", data: logs, meta: { count: logs.length } });
  } catch (err) {
    return next(err);
  }
});

router.post("/products/sync-external", async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.body?.limit) || 60));
    const result = await syncExternalProducts({
      limit,
      fallbackSellerId: req.user.userId
    });

    await recordAudit({
      actor: req.user.userId,
      actorRole: req.user.role,
      action: "EXTERNAL_CATALOG_SYNCED",
      resourceType: "Product",
      metadata: result,
      ip: req.ip
    });

    return sendSuccess(res, {
      message: `Synced ${result.fetched} products from external API (${result.inserted} new, ${result.updated} updated).`,
      data: result
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
