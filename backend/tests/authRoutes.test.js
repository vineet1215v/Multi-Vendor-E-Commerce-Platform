import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import User from "../models/User.js";
import Otp from "../models/Otp.js";
import RefreshToken from "../models/RefreshToken.js";
import { hashOtp } from "../utils/otpUtils.js";
import authRoutes from "../routes/authRoutes.js";
import userRoutes from "../routes/userRoutes.js";
import errorHandler from "../middlewares/errorHandler.js";

test("register accepts name, email, and password and creates unverified user + verification OTP", async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const originalOtpUpdateMany = Otp.updateMany;
  const originalOtpCreate = Otp.create;
  const originalEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "test";
  let createdUser;
  let verifyOtpCreated = false;

  User.findOne = async () => null;
  User.create = async (userData) => {
    createdUser = userData;
    return { _id: "test-user-id", ...userData };
  };
  Otp.updateMany = async () => ({});
  Otp.create = async (doc) => {
    verifyOtpCreated = doc.purpose === "email_verification" && doc.otpHash.length === 64;
    return doc;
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
    assert.equal(createdUser.isEmailVerified, false);
    assert.equal(verifyOtpCreated, true);
  } finally {
    process.env.NODE_ENV = originalEnv;
    User.findOne = originalFindOne;
    User.create = originalCreate;
    Otp.updateMany = originalOtpUpdateMany;
    Otp.create = originalOtpCreate;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("register rejects duplicate email with 409", async () => {
  const originalFindOne = User.findOne;
  User.findOne = async () => ({ _id: "existing-id", email: "ravi@example.com" });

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
          email: "Ravi@Example.com",
          password: "Ravi@12345"
        })
      }
    );
    const body = await response.json();

    assert.equal(response.status, 409);
    assert.equal(body.success, false);
  } finally {
    User.findOne = originalFindOne;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("verify-email accepts flat { token } JSON body", async () => {
  const originalFindOne = User.findOne;
  let saved = false;
  User.findOne = () => ({
    select: async () => ({
      _id: "507f1f77bcf86cd799439011",
      email: "ravi@example.com",
      isEmailVerified: false,
      save: async function () {
        saved = true;
      }
    })
  });

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/auth/verify-email`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: "valid-token-value" })
      }
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isEmailVerified, true);
    assert.equal(saved, true);
  } finally {
    User.findOne = originalFindOne;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("login blocks unverified email with 403 and requires OTP after verification", async () => {
  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "test";
  const origUserFindOne = User.findOne;
  const origOtpFindOne = Otp.findOne;
  const origOtpUpdateMany = Otp.updateMany;
  const origOtpCreate = Otp.create;

  let loginOtpCreated = false;

  User.findOne = () => ({
    select: async () => ({
      _id: "507f1f77bcf86cd799439088",
      name: "Test User",
      email: "verifyflow@example.in",
      role: "customer",
      isEmailVerified: false,
      comparePassword: async () => true
    })
  });
  Otp.findOne = () => ({ sort: async () => null });
  Otp.updateMany = async () => ({});
  Otp.create = async (doc) => {
    if (doc.purpose === "login") loginOtpCreated = true;
    return doc;
  };

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const base = `http://127.0.0.1:${server.address().port}/api/auth`;

    const unverifiedRes = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "verifyflow@example.in", password: "Password@123" })
    });
    assert.equal(unverifiedRes.status, 403);
    assert.equal(loginOtpCreated, false);

    User.findOne = () => {
      const userObj = {
        _id: "507f1f77bcf86cd799439088",
        name: "Test User",
        email: "verifyflow@example.in",
        role: "customer",
        isEmailVerified: true,
        comparePassword: async () => true
      };
      return Object.assign(Promise.resolve(userObj), {
        select: async () => userObj
      });
    };

    const verifiedRes = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "verifyflow@example.in", password: "Password@123" })
    });
    const verifiedBody = await verifiedRes.json();
    assert.equal(verifiedRes.status, 200);
    assert.equal(verifiedBody.data.otpRequired, true);
    assert.equal(verifiedBody.data.accessToken, undefined);
    assert.equal(loginOtpCreated, true);
  } finally {
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
    User.findOne = origUserFindOne;
    Otp.findOne = origOtpFindOne;
    Otp.updateMany = origOtpUpdateMany;
    Otp.create = origOtpCreate;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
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
      server.close((error) => (error ? reject(error) : resolve()));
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
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("OTP request hashes OTP, enforces cooldown, and OTP verify issues JWT + HttpOnly cookie", async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevAccess = process.env.JWT_ACCESS_SECRET;
  const prevRefresh = process.env.JWT_REFRESH_SECRET;
  process.env.NODE_ENV = "test";
  process.env.JWT_ACCESS_SECRET = "test-otp-access";
  process.env.JWT_REFRESH_SECRET = "test-otp-refresh";

  const origOtpFindOne = Otp.findOne;
  const origOtpUpdateMany = Otp.updateMany;
  const origOtpCreate = Otp.create;
  const origOtpFindOneAndUpdate = Otp.findOneAndUpdate;
  const origUserFindOne = User.findOne;
  const origRtCreate = RefreshToken.create;

  let storedOtpDoc = null;
  let rtCreated = false;

  User.findOne = async () => ({
    _id: "507f1f77bcf86cd799439099",
    name: "Aarav Sharma",
    email: "aarav@example.in",
    role: "customer",
    isEmailVerified: true,
    save: async () => {}
  });
  Otp.findOne = () => ({ sort: async () => storedOtpDoc });
  Otp.updateMany = async () => ({});
  Otp.create = async (doc) => {
    storedOtpDoc = {
      _id: "otp-doc-1",
      ...doc,
      save: async function () {
        storedOtpDoc = this;
      }
    };
    return storedOtpDoc;
  };
  Otp.findOneAndUpdate = async () => {
    if (!storedOtpDoc || storedOtpDoc.usedAt) return null;
    storedOtpDoc.usedAt = new Date();
    return storedOtpDoc;
  };
  RefreshToken.create = async () => {
    rtCreated = true;
    return {};
  };

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const base = `http://127.0.0.1:${server.address().port}/api/auth`;

    const req1 = await fetch(`${base}/otp/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "aarav@example.in", purpose: "login" })
    });
    assert.equal(req1.status, 200);
    assert.ok(storedOtpDoc.otpHash && storedOtpDoc.otpHash.length === 64);

    const reqCooldown = await fetch(`${base}/otp/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "aarav@example.in", purpose: "login" })
    });
    assert.equal(reqCooldown.status, 429);

    storedOtpDoc.otpHash = hashOtp("654321");
    const wrongVerify = await fetch(`${base}/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "aarav@example.in", otp: "111111", purpose: "login" })
    });
    assert.equal(wrongVerify.status, 400);
    assert.equal(storedOtpDoc.attempts, 1);

    const goodVerify = await fetch(`${base}/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "aarav@example.in", otp: "654321", purpose: "login" })
    });
    const body = await goodVerify.json();
    assert.equal(goodVerify.status, 200);
    assert.ok(body.data.accessToken);
    assert.equal(rtCreated, true);
    assert.ok(goodVerify.headers.get("set-cookie")?.includes("refreshToken="));
    assert.ok(goodVerify.headers.get("set-cookie")?.includes("HttpOnly"));
    assert.ok(storedOtpDoc.usedAt);
  } finally {
    Otp.findOne = origOtpFindOne;
    Otp.updateMany = origOtpUpdateMany;
    Otp.create = origOtpCreate;
    Otp.findOneAndUpdate = origOtpFindOneAndUpdate;
    User.findOne = origUserFindOne;
    RefreshToken.create = origRtCreate;
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
    if (prevAccess === undefined) delete process.env.JWT_ACCESS_SECRET;
    else process.env.JWT_ACCESS_SECRET = prevAccess;
    if (prevRefresh === undefined) delete process.env.JWT_REFRESH_SECRET;
    else process.env.JWT_REFRESH_SECRET = prevRefresh;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
