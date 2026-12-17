import jwt from "jsonwebtoken";
import crypto from "crypto";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      role: user.role
    },
    process.env.JWT_ACCESS_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
      algorithm: "HS256"
    }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {},
    process.env.JWT_REFRESH_SECRET,
    {
      subject: user._id.toString(),
      jwtid: crypto.randomUUID(),
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
      algorithm: "HS256"
    }
  );
};

export const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};
