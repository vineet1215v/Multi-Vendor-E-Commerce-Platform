import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById
} from "../controllers/orderController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import {
  createOrderSchema,
  orderIdParamsSchema
} from "../validators/orderValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
  "/",
  authorize("customer"),
  validate(createOrderSchema),
  createOrder
);

router.get(
  "/",
  authorize("customer", "admin"),
  getMyOrders
);

router.get(
  "/:id",
  authorize("customer", "admin"),
  validate(orderIdParamsSchema, "params"),
  getOrderById
);

export default router;
