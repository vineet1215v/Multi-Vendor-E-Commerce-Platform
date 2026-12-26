import express from "express";
import { z } from "zod";
import Notification from "../models/Notification.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { emitToUser } from "../sockets/socketServer.js";

const router = express.Router();
const idParam = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID") }).strict();

/**
 * Persists a notification in MongoDB and pushes it in real time via Socket.IO.
 */
export const createAndEmitNotification = async ({
  recipient,
  type = "system",
  title,
  message,
  relatedType = null,
  relatedId = null
}) => {
  try {
    const doc = await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedType,
      relatedId: relatedId ? String(relatedId) : null
    });
    emitToUser(recipient.toString(), "notification:new", doc);
    return doc;
  } catch {
    return null;
  }
};

router.use(authMiddleware);

router.get("/", async (req, res, next) => {
  try {
    const items = await Notification.find({ recipient: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const unreadCount = items.filter((n) => !n.read).length;
    return sendSuccess(res, {
      message: "Notifications fetched",
      data: items,
      meta: { unreadCount }
    });
  } catch (err) {
    return next(err);
  }
});

router.patch("/read-all", async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.userId, read: false },
      { $set: { read: true } }
    );
    return sendSuccess(res, { message: "All notifications marked as read" });
  } catch (err) {
    return next(err);
  }
});

router.patch("/:id/read", validate(idParam, "params"), async (req, res, next) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.validatedParams.id, recipient: req.user.userId },
      { $set: { read: true } },
      { returnDocument: "after" }
    );
    if (!notif) throw new AppError("Notification not found", 404);
    return sendSuccess(res, { message: "Notification marked as read", data: notif });
  } catch (err) {
    return next(err);
  }
});

export default router;
