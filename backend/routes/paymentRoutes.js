import crypto from "node:crypto";
import express from "express";
import { z } from "zod";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");

const createPaymentSchema = z.object({
  orderId: mongoId,
  gateway: z.enum(["razorpay", "cod"]),
  idempotencyKey: z.string().min(8).max(100).optional()
}).strict();

const verifyRazorpaySchema = z.object({
  orderId: mongoId,
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1)
}).strict();

router.use(authMiddleware);

router.post("/create-order", authorize("customer"), validate(createPaymentSchema), async (req, res, next) => {
  try {
    const { orderId, gateway, idempotencyKey } = req.body;
    const order = await Order.findById(orderId);
    if (!order) throw new AppError("Order not found", 404);
    if (order.customer.toString() !== req.user.userId) {
      throw new AppError("You are not authorized to pay for this order", 403);
    }

    if (idempotencyKey) {
      const existing = await Payment.findOne({ idempotencyKey });
      if (existing) {
        return sendSuccess(res, { message: "Existing payment record returned", data: existing });
      }
    }

    if (gateway === "cod") {
      const payment = await Payment.create({
        order: order._id,
        customer: req.user.userId,
        amount: order.totalAmount,
        currency: "INR",
        gateway: "cod",
        status: "pending",
        idempotencyKey
      });
      return sendSuccess(res, { statusCode: 201, message: "COD payment recorded as pending", data: payment });
    }

    // Real Razorpay integration boundary — never fakes a successful payment
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new AppError(
        "Razorpay is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env or choose Cash on Delivery.",
        503
      );
    }

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Basic " +
          Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")
      },
      body: JSON.stringify({
        amount: Math.round(order.totalAmount * 100), // paise
        currency: "INR",
        receipt: order._id.toString()
      })
    });

    if (!rzpRes.ok) {
      throw new AppError("Unable to initiate Razorpay order", 502);
    }

    const rzpOrder = await rzpRes.json();
    const payment = await Payment.create({
      order: order._id,
      customer: req.user.userId,
      amount: order.totalAmount,
      currency: "INR",
      gateway: "razorpay",
      gatewayOrderId: rzpOrder.id,
      status: "processing",
      idempotencyKey
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: "Razorpay order created",
      data: {
        payment,
        razorpayOrderId: rzpOrder.id,
        keyId: process.env.RAZORPAY_KEY_ID,
        amountPaise: rzpOrder.amount
      }
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/verify", authorize("customer"), validate(verifyRazorpaySchema), async (req, res, next) => {
  try {
    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new AppError("Razorpay secret is not configured on the server.", 503);
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (expected !== razorpaySignature) {
      await Payment.findOneAndUpdate(
        { order: orderId, gatewayOrderId: razorpayOrderId },
        { $set: { status: "failed" } }
      );
      throw new AppError("Invalid payment signature", 400);
    }

    const payment = await Payment.findOneAndUpdate(
      { order: orderId, gatewayOrderId: razorpayOrderId },
      { $set: { gatewayPaymentId: razorpayPaymentId, status: "paid" } },
      { returnDocument: "after" }
    );
    if (!payment) throw new AppError("Payment record not found", 404);

    await Order.findByIdAndUpdate(orderId, { $set: { status: "confirmed" } });

    return sendSuccess(res, { message: "Payment verified and order confirmed", data: payment });
  } catch (err) {
    return next(err);
  }
});

router.get("/", authorize("admin"), async (req, res, next) => {
  try {
    const payments = await Payment.find().populate("customer", "name email").sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Payments fetched", data: payments, meta: { count: payments.length } });
  } catch (err) {
    return next(err);
  }
});

export default router;
