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

import {
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendOtpEmail
} from "./emailService.js";
import Otp from "../models/Otp.js";
import {
  OTP_COOLDOWN_SECONDS,
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  generateOtpCode,
  hashOtp,
  verifyOtpHash
} from "../utils/otpUtils.js";

import { generateVerificationToken } from "../utils/verificationTokenUtils.js";

export const registerUser = async (userData) => {
  const { name, email, password } = userData;
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Check whether email already exists
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  const { rawToken, tokenHash } = generateVerificationToken();

  // 2. Create user
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: "customer",
    isEmailVerified: false,
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: new Date(
      Date.now() + 24 * 60 * 60 * 1000
    )
  });

  const verificationLink =
    `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify-email?token=${rawToken}`;

  await sendVerificationEmail(user.email, verificationLink);

  // Also issue an email_verification 6-digit OTP so users can verify inline right after signup
  await Otp.updateMany(
    { email: normalizedEmail, purpose: "email_verification", usedAt: null },
    { $set: { usedAt: new Date() } }
  );
  const verifyOtpCode = generateOtpCode();
  const createdVerifyOtp = await Otp.create({
    email: normalizedEmail,
    purpose: "email_verification",
    otpHash: hashOtp(verifyOtpCode),
    attempts: 0,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    usedAt: null,
    lastSentAt: new Date()
  });
  try {
    await sendOtpEmail(normalizedEmail, verifyOtpCode, "email_verification");
  } catch (err) {
    await Otp.deleteOne({ _id: createdVerifyOtp._id }).catch(() => {});
    throw err;
  }

  // 3. Return only safe user information
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified
  };
};

export const resendEmailVerification = async (email) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  // Non-enumerating generic response
  if (!user || user.isEmailVerified) {
    return { cooldownSeconds: OTP_COOLDOWN_SECONDS };
  }

  const { rawToken, tokenHash } = generateVerificationToken();
  user.emailVerificationTokenHash = tokenHash;
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  const verificationLink =
    `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify-email?token=${rawToken}`;
  await sendVerificationEmail(user.email, verificationLink);

  return await requestOtp(normalizedEmail, "email_verification");
};

export const loginUser = async (userData) => {
  const { email, password } = userData;
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Find user and explicitly retrieve password hash
  const user = await User.findOne({
    email: normalizedEmail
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

  // 4. Require email verification before allowing login
  if (!user.isEmailVerified) {
    const error = new Error("Please verify your email address before signing in.");
    error.statusCode = 403;
    error.code = "EMAIL_NOT_VERIFIED";
    throw error;
  }

  // 5. Mandatory second factor: issue a 6-digit login OTP instead of tokens immediately
  let cooldownSeconds = OTP_COOLDOWN_SECONDS;
  try {
    const otpMeta = await requestOtp(normalizedEmail, "login");
    cooldownSeconds = otpMeta.cooldownSeconds || OTP_COOLDOWN_SECONDS;
  } catch (err) {
    if (err.statusCode === 429) {
      cooldownSeconds = OTP_COOLDOWN_SECONDS;
    } else {
      throw err;
    }
  }

  return {
    otpRequired: true,
    email: user.email,
    purpose: "login",
    cooldownSeconds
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

  // Step 7: Revoke all active refresh tokens for this user
  await RefreshToken.updateMany(
    { user: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );

  return true;
};


export const verifyUserEmail = async (rawToken) => {

  // Step 1: Hash the token received from frontend
  const tokenHash = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");

  // Step 2: Find user with valid token
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpires: { $gt: new Date() }
  }).select(
    "+emailVerificationTokenHash +emailVerificationExpires"
  );

  // Step 3: Check validity
  if (!user) {
    const error = new Error("Invalid or expired verification token");
    error.statusCode = 400;
    throw error;
  }

  // Step 4: Verify email
  user.isEmailVerified = true;

  // Step 5: Remove verification token
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpires = undefined;

  // Step 6: Save changes
  await user.save();

  return {
    _id: user._id,
    email: user.email,
    isEmailVerified: user.isEmailVerified
  };
};

export const requestOtp = async (email, purpose = "login") => {
  const normalizedEmail = email.trim().toLowerCase();

  // Enforce resend cooldown on the most recent active OTP record
  const recentOtp = await Otp.findOne({
    email: normalizedEmail,
    purpose,
    usedAt: null
  }).sort({ createdAt: -1 });

  if (recentOtp) {
    const elapsedSec = (Date.now() - new Date(recentOtp.lastSentAt).getTime()) / 1000;
    if (elapsedSec < OTP_COOLDOWN_SECONDS) {
      const waitSec = Math.ceil(OTP_COOLDOWN_SECONDS - elapsedSec);
      const error = new Error(`Please wait ${waitSec} seconds before requesting another OTP.`);
      error.statusCode = 429;
      throw error;
    }
  }

  const user = await User.findOne({ email: normalizedEmail });
  // Non-enumerating response: avoid leaking whether an email exists
  if (!user) {
    return { cooldownSeconds: OTP_COOLDOWN_SECONDS };
  }

  // Invalidate prior unused OTPs for this email & purpose
  await Otp.updateMany(
    { email: normalizedEmail, purpose, usedAt: null },
    { $set: { usedAt: new Date() } }
  );

  const otp = generateOtpCode();
  const otpHash = hashOtp(otp);

  const createdOtp = await Otp.create({
    email: normalizedEmail,
    purpose,
    otpHash,
    attempts: 0,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    usedAt: null,
    lastSentAt: new Date()
  });

  try {
    await sendOtpEmail(normalizedEmail, otp, purpose);
  } catch (err) {
    // Roll back unsent OTP so the user isn't locked into a 60s cooldown
    await Otp.deleteOne({ _id: createdOtp._id }).catch(() => {});
    throw err;
  }

  return { cooldownSeconds: OTP_COOLDOWN_SECONDS };
};

export const verifyOtp = async (email, candidateOtp, purpose = "login") => {
  const normalizedEmail = email.trim().toLowerCase();

  const record = await Otp.findOne({
    email: normalizedEmail,
    purpose,
    usedAt: null,
    expiresAt: { $gt: new Date() }
  }).sort({ createdAt: -1 });

  if (!record) {
    const error = new Error("Invalid or expired OTP. Please request a new code.");
    error.statusCode = 400;
    throw error;
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    record.usedAt = new Date();
    await record.save();
    const error = new Error("Maximum OTP attempts exceeded. Please request a new code.");
    error.statusCode = 429;
    throw error;
  }

  const isMatch = verifyOtpHash(candidateOtp, record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      record.usedAt = new Date();
    }
    await record.save();
    const error = new Error("Incorrect OTP code.");
    error.statusCode = 400;
    throw error;
  }

  // Single-use atomic invalidation
  const consumed = await Otp.findOneAndUpdate(
    { _id: record._id, usedAt: null },
    { $set: { usedAt: new Date() } },
    { returnDocument: "after" }
  );

  if (!consumed) {
    const error = new Error("This OTP has already been used.");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    const error = new Error("Account not found.");
    error.statusCode = 404;
    throw error;
  }

  if (purpose === "email_verification") {
    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified
      }
    };
  }

  // purpose === "login" -> require verified email before issuing tokens
  if (!user.isEmailVerified) {
    const error = new Error("Please verify your email address before signing in.");
    error.statusCode = 403;
    error.code = "EMAIL_NOT_VERIFIED";
    throw error;
  }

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
      role: user.role,
      isEmailVerified: user.isEmailVerified
    },
    accessToken,
    refreshToken
  };
};