import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import Order from "../models/Order.js";
import orderRoutes from "../routes/orderRoutes.js";
import errorHandler from "../middlewares/errorHandler.js";

const CUSTOMER_ID = "507f1f77bcf86cd799439021";
const OTHER_CUSTOMER_ID = "507f1f77bcf86cd799439022";
const ORDER_ID = "507f1f77bcf86cd799439031";
const PRODUCT_ID = "507f1f77bcf86cd799439041";

const withOrderServer = async (run) => {
  const prevSecret = process.env.JWT_ACCESS_SECRET;
  process.env.JWT_ACCESS_SECRET = "test-order-secret";

  const app = express();
  app.use(express.json());
  app.use("/api/orders", orderRoutes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  const makeToken = (role = "customer", sub = CUSTOMER_ID) =>
    jwt.sign({ role }, process.env.JWT_ACCESS_SECRET, {
      subject: sub,
      algorithm: "HS256"
    });

  try {
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}/api/orders`, makeToken);
  } finally {
    if (prevSecret === undefined) delete process.env.JWT_ACCESS_SECRET;
    else process.env.JWT_ACCESS_SECRET = prevSecret;
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
};

test("POST /api/orders rejects unauthenticated requests and spoofed customerId", async () => {
  await withOrderServer(async (baseUrl, makeToken) => {
    const unauth = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ productId: PRODUCT_ID, quantity: 1 }] })
    });
    assert.equal(unauth.status, 401);

    const spoofed = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${makeToken("customer")}`
      },
      body: JSON.stringify({
        customerId: OTHER_CUSTOMER_ID,
        items: [{ productId: PRODUCT_ID, quantity: 1 }]
      })
    });
    assert.equal(spoofed.status, 400);
  });
});

test("GET /api/orders/:id enforces customer ownership", async () => {
  const originalFindById = Order.findById;
  Order.findById = async () => ({
    _id: ORDER_ID,
    customer: OTHER_CUSTOMER_ID,
    items: [],
    totalAmount: 999
  });

  try {
    await withOrderServer(async (baseUrl, makeToken) => {
      const forbidden = await fetch(`${baseUrl}/${ORDER_ID}`, {
        headers: { Authorization: `Bearer ${makeToken("customer", CUSTOMER_ID)}` }
      });
      assert.equal(forbidden.status, 403);

      const allowedOwner = await fetch(`${baseUrl}/${ORDER_ID}`, {
        headers: { Authorization: `Bearer ${makeToken("customer", OTHER_CUSTOMER_ID)}` }
      });
      assert.equal(allowedOwner.status, 200);

      const allowedAdmin = await fetch(`${baseUrl}/${ORDER_ID}`, {
        headers: { Authorization: `Bearer ${makeToken("admin", CUSTOMER_ID)}` }
      });
      assert.equal(allowedAdmin.status, 200);
    });
  } finally {
    Order.findById = originalFindById;
  }
});
