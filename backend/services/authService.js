import User from "../models/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken
} from "../utils/tokenUtils.js";

import crypto from "crypto";

import jwt from "jsonwebtoken";

import RefreshToken from "../models/RefreshToken.js"

import { generatePasswordResetToken } from "../utils/resetTokenUtils.js";

import { sendPasswordResetEmail } from "./emailService.js";

export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  // 1. Check whether email already exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // 2. Create user
  const user = await User.create({
    name,
    email,
    password,
    role: "customer"
  });

  // 3. Return only safe user information
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
};

export const loginUser = async (userData) => {
  const { email, password } = userData;

  // 1. Find user and explicitly retrieve password hash
  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+password");

  // 2. Check whether user exists
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 3. Compare entered password with stored hash
  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 4. Return safe user information
const accessToken = generateAccessToken(user);
const refreshToken = generateRefreshToken(user);

const familyId = crypto.randomUUID();

const decodedRefreshToken = jwt.decode(refreshToken);

await RefreshToken.create({
  user: user._id,
  tokenHash: hashRefreshToken(refreshToken),
  familyId,
  expiresAt: new Date(decodedRefreshToken.exp * 1000)
});


return {
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  },
  accessToken,
  refreshToken
};
};


export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };
};

export const refreshUserTokens = async (refreshToken) => {
  // 1. Verify the JWT signature and expiration
  let decoded;

  try {
    decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      {
        algorithms: ["HS256"]
      }
    );
  } catch {
    const error = new Error("Invalid or expired refresh token");
    error.statusCode = 401;
    throw error;
  }

  // 2. Hash the received token
  const tokenHash = hashRefreshToken(refreshToken);

  // 3. Find its database record
  const tokenRecord = await RefreshToken.findOne({ tokenHash });

  if (!tokenRecord) {
    const error = new Error("Refresh token not recognized");
    error.statusCode = 401;
    throw error;
  }

  // 4. Detect reuse of an already-revoked token
  if (tokenRecord.revokedAt) {
    await RefreshToken.updateMany(
      { familyId: tokenRecord.familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );

    const error = new Error("Refresh token reuse detected. Please log in again.");
    error.statusCode = 401;
    throw error;
  }

  // 5. Check expiry explicitly
  if (tokenRecord.expiresAt <= new Date()) {
    const error = new Error("Refresh token expired");
    error.statusCode = 401;
    throw error;
  }

  // 6. Confirm token belongs to the expected user
  if (tokenRecord.user.toString() !== decoded.sub) {
    const error = new Error("Invalid refresh token");
    error.statusCode = 401;
    throw error;
  }

  // 7. Fetch current user
  const user = await User.findById(decoded.sub);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 401;
    throw error;
  }

  // 8. Atomically revoke the old token
  const revokedRecord = await RefreshToken.findOneAndUpdate(
    {
      _id: tokenRecord._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    },
    {
      $set: { revokedAt: new Date() }
    },
    {
      new: true
    }
  );

  if (!revokedRecord) {
    const error = new Error("Refresh token has already been used");
    error.statusCode = 401;
    throw error;
  }

  // 9. Generate replacement tokens
  const newAccessToken = generateAccessToken(user);

  const newRefreshToken = generateRefreshToken(user);

  const newDecodedToken = jwt.decode(newRefreshToken);

  // 10. Store the replacement token in the same family
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(newRefreshToken),
    familyId: tokenRecord.familyId,
    expiresAt: new Date(newDecodedToken.exp * 1000)
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken
  };
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashRefreshToken(refreshToken);

  await RefreshToken.findOneAndUpdate(
    {
      tokenHash,
      revokedAt: null
    },
    {
      $set: {
        revokedAt: new Date()
      }
    }
  );
};
export const requestPasswordReset = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail
  });

  // Do not reveal whether the account exists.
  if (!user) {
    return;
  }

  const { rawToken, tokenHash } = generatePasswordResetToken();

  user.passwordResetTokenHash = tokenHash;

  user.passwordResetExpires = new Date(
    Date.now() + 15 * 60 * 1000
  );

  await user.save();

  const resetLink =
    `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

  await sendPasswordResetEmail(user.email, resetLink);
};

export const resetUserPassword = async (rawToken, newPassword) => {

  // Step 1: Hash the token received from the frontend
  const tokenHash = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  // Step 2: Find user with matching token and valid expiry
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() }
  }).select("+passwordResetTokenHash +passwordResetExpires");

  // Step 3: Reject invalid or expired tokens
  if (!user) {
    const error = new Error("Invalid or expired password reset token");
    error.statusCode = 400;
    throw error;
  }

  // Step 4: Update password
  user.password = newPassword;

  // Step 5: Invalidate reset token
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;

  // Step 6: Save user
  await user.save();

  return true;
};