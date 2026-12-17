import express from "express";

import { createOrder } from "../controllers/orderController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/", createOrder);

router.post(
  "/",
  authMiddleware,
  authorize("customer"),
  createOrder
);

export default router;