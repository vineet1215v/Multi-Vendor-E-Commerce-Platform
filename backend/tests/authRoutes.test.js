import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import User from "../models/User.js";
import authRoutes from "../routes/authRoutes.js";
import userRoutes from "../routes/userRoutes.js";
import errorHandler from "../middlewares/errorHandler.js";

test("register accepts name, email, and password in the JSON body", async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  let createdUser;

  User.findOne = async () => null;
  User.create = async (userData) => {
    createdUser = userData;
    return { _id: "test-user-id", ...userData };
  };

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/auth/register`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Ravi Kumar",
          email: "ravi@example.com",
          password: "Ravi@12345"
        })
      }
    );
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.user.name, "Ravi Kumar");
    assert.equal(createdUser.email, "ravi@example.com");
    assert.equal(createdUser.role, "customer");
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("forgot-password accepts an email in the JSON body", async () => {
  const originalFindOne = User.findOne;
  User.findOne = async () => null;

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/auth/forgot-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "rohan.sharma@example.com" })
      }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.match(body.message, /If an account with that email exists/);
  } finally {
    User.findOne = originalFindOne;
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("GET /api/users/profile returns the authenticated user profile", async () => {
  const previousSecret = process.env.JWT_ACCESS_SECRET;
  process.env.JWT_ACCESS_SECRET = "test-access-secret";

  const app = express();
  app.use("/api/users", userRoutes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    const token = jwt.sign(
      { role: "customer" },
      process.env.JWT_ACCESS_SECRET,
      { subject: "507f1f77bcf86cd799439011", algorithm: "HS256" }
    );
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/users/profile`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.data.user.userId, "507f1f77bcf86cd799439011");
    assert.equal(body.data.user.role, "customer");
  } finally {
    if (previousSecret === undefined) {
      delete process.env.JWT_ACCESS_SECRET;
    } else {
      process.env.JWT_ACCESS_SECRET = previousSecret;
    }

    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
