import {
  placeOrder,
  getOrdersForUser,
  getOrderByIdForUser
} from "../services/orderService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const createOrder = async (req, res, next) => {
  try {
    // Always derive customer identity from verified server-side JWT context
    const customerId = req.user.userId;
    const { items } = req.body;

    const order = await placeOrder(customerId, items);

    return sendSuccess(res, {
      statusCode: 201,
      message: "Order placed successfully",
      data: order
    });
  } catch (error) {
    return next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await getOrdersForUser(req.user);

    return sendSuccess(res, {
      statusCode: 200,
      message: "Orders fetched successfully",
      data: orders,
      meta: { count: orders.length }
    });
  } catch (error) {
    return next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await getOrderByIdForUser(req.validatedParams.id, req.user);

    return sendSuccess(res, {
      statusCode: 200,
      message: "Order fetched successfully",
      data: order
    });
  } catch (error) {
    return next(error);
  }
};
