import mongoose from "mongoose";

import { placeOrder } from "../services/orderService.js";

export const createOrder = async (req, res, next) => {
  try {

    const { customerId, items } = req.body;

    if (!mongoose.isObjectIdOrHexString(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item"
      });
    }

    const order = await placeOrder(customerId, items);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order
    });

  } catch (error) {
    next(error);
  }
};