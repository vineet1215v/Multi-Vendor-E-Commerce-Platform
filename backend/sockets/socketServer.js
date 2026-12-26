import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

let ioInstance = null;

/**
 * Initializes authenticated Socket.IO server bound to the HTTP server.
 * Users automatically join their private room `user:<userId>` and role room `role:<role>`.
 */
export const initSocketServer = (httpServer, allowedOrigins = []) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST"]
    }
  });

  ioInstance.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

      if (!token) {
        return next(new Error("Authentication token required for real-time connection"));
      }

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
        algorithms: ["HS256"]
      });

      socket.user = { userId: decoded.sub, role: decoded.role };
      return next();
    } catch {
      return next(new Error("Invalid or expired real-time token"));
    }
  });

  ioInstance.on("connection", (socket) => {
    const { userId, role } = socket.user;
    socket.join(`user:${userId}`);
    socket.join(`role:${role}`);
    logger.info(`Socket connected: user=${userId} role=${role}`);

    socket.on("disconnect", () => {
      logger.info(`Socket disconnected: user=${userId}`);
    });
  });

  return ioInstance;
};

export const getIO = () => ioInstance;

export const emitToUser = (userId, event, payload) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
};

export const emitToRole = (role, event, payload) => {
  if (!ioInstance || !role) return;
  ioInstance.to(`role:${role}`).emit(event, payload);
};
