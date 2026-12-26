import express from "express";
import { z } from "zod";
import authMiddleware from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.js";
import User from "../models/User.js";
import Address from "../models/Address.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { getMyProfile } from "../controllers/userController.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const idParams = z.object({ id: mongoId }).strict();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60)
}).strict();

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  addressLine: z.string().trim().min(5).max(240),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  type: z.enum(["Home", "Work"]).optional(),
  isDefault: z.boolean().optional()
}).strict();

router.use(authMiddleware);

router.get("/profile", getMyProfile);

router.patch("/profile", validate(updateProfileSchema), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { name: req.body.name } },
      { returnDocument: "after", runValidators: true }
    ).select("name email role isEmailVerified");
    if (!user) throw new AppError("User not found", 404);
    return sendSuccess(res, { message: "Profile updated", data: { user } });
  } catch (err) {
    return next(err);
  }
});

router.get("/addresses", async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user.userId }).sort({ isDefault: -1, createdAt: -1 }).lean();
    return sendSuccess(res, { message: "Addresses fetched", data: addresses });
  } catch (err) {
    return next(err);
  }
});

router.post("/addresses", validate(addressSchema), async (req, res, next) => {
  try {
    if (req.body.isDefault) {
      await Address.updateMany({ user: req.user.userId }, { $set: { isDefault: false } });
    }
    const address = await Address.create({ ...req.body, user: req.user.userId });
    return sendSuccess(res, { statusCode: 201, message: "Address saved", data: address });
  } catch (err) {
    return next(err);
  }
});

router.delete("/addresses/:id", validate(idParams, "params"), async (req, res, next) => {
  try {
    const removed = await Address.findOneAndDelete({
      _id: req.validatedParams.id,
      user: req.user.userId
    });
    if (!removed) throw new AppError("Address not found", 404);
    return sendSuccess(res, { message: "Address deleted", data: removed });
  } catch (err) {
    return next(err);
  }
});

export default router;
