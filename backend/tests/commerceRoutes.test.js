import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import Category from "../models/Category.js";
import Coupon from "../models/Coupon.js";
import User from "../models/User.js";
import categoryRoutes from "../routes/categoryRoutes.js";
import couponRoutes from "../routes/couponRoutes.js";
import adminRoutes from "../routes/adminRoutes.js";
import cartRoutes from "../routes/cartRoutes.js";
import errorHandler from "../middlewares/errorHandler.js";
import { calculateCheckoutTotals } from "../utils/financialCalculator.js";

const makeApp = () => {
  const app = express();
  app.use(express.json());
  app.use("/api/categories", categoryRoutes);
  app.use("/api/coupons", couponRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/cart", cartRoutes);
  app.use(errorHandler);
  return app;
};

const withApp = async (run) => {
  const prev = process.env.JWT_ACCESS_SECRET;
  process.env.JWT_ACCESS_SECRET = "test-commerce-secret";
  const server = makeApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  const token = (role = "customer", sub = "507f1f77bcf86cd799439051") =>
    jwt.sign({ role }, process.env.JWT_ACCESS_SECRET, { subject: sub, algorithm: "HS256" });
  try {
    await run(`http://127.0.0.1:${server.address().port}`, token);
  } finally {
    if (prev === undefined) delete process.env.JWT_ACCESS_SECRET;
    else process.env.JWT_ACCESS_SECRET = prev;
    await new Promise((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  }
};

test("financialCalculator computes GST, free shipping threshold, and commission", () => {
  const res = calculateCheckoutTotals({ subtotal: 2000, discount: 200, gstRate: 0.18, commissionRate: 0.08 });
  assert.equal(res.taxableAmount, 1800);
  assert.equal(res.tax, 324);
  assert.equal(res.shipping, 0);
  assert.equal(res.total, 2124);
  assert.equal(res.platformCommission, 144);
  assert.equal(res.sellerNetAmount, 1656);
});

test("categories route allows public read and rejects non-admin create", async () => {
  const originalFind = Category.find;
  Category.find = () => ({ sort: () => ({ lean: async () => [{ name: "Electronics", slug: "electronics" }] }) });
  try {
    await withApp(async (baseUrl, token) => {
      const pub = await fetch(`${baseUrl}/api/categories`);
      assert.equal(pub.status, 200);
      const body = await pub.json();
      assert.equal(body.data.length, 1);

      const forbidden = await fetch(`${baseUrl}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token("customer")}` },
        body: JSON.stringify({ name: "Audio" })
      });
      assert.equal(forbidden.status, 403);
    });
  } finally {
    Category.find = originalFind;
  }
});

test("coupon validate enforces maxDiscount cap and rejects expired coupons", async () => {
  const originalFindOne = Coupon.findOne;
  try {
    await withApp(async (baseUrl, token) => {
      Coupon.findOne = async () => ({
        code: "SAVE20",
        discountType: "percentage",
        value: 20,
        minOrderValue: 500,
        maxDiscount: 300,
        usageLimit: 100,
        usedCount: 5,
        expiresAt: new Date(Date.now() + 86400000),
        isActive: true
      });
      const valid = await fetch(`${baseUrl}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token("customer")}` },
        body: JSON.stringify({ code: "save20", subtotal: 5000 })
      });
      const vBody = await valid.json();
      assert.equal(valid.status, 200);
      assert.equal(vBody.data.discount, 300);

      Coupon.findOne = async () => ({
        code: "OLD10",
        discountType: "fixed",
        value: 100,
        minOrderValue: 0,
        expiresAt: new Date(Date.now() - 86400000),
        isActive: true
      });
      const expired = await fetch(`${baseUrl}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token("customer")}` },
        body: JSON.stringify({ code: "OLD10", subtotal: 1000 })
      });
      assert.equal(expired.status, 400);
    });
  } finally {
    Coupon.findOne = originalFindOne;
  }
});

test("cart requires authentication and admin users route enforces admin role", async () => {
  const originalFind = User.find;
  User.find = () => ({ select: () => ({ sort: () => ({ lean: async () => [{ name: "Admin" }] }) }) });
  try {
    await withApp(async (baseUrl, token) => {
      const cartUnauth = await fetch(`${baseUrl}/api/cart`);
      assert.equal(cartUnauth.status, 401);

      const adminDenied = await fetch(`${baseUrl}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token("seller")}` }
      });
      assert.equal(adminDenied.status, 403);

      const adminOk = await fetch(`${baseUrl}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token("admin")}` }
      });
      assert.equal(adminOk.status, 200);
    });
  } finally {
    User.find = originalFind;
  }
});
