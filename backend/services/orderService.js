import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import AppError from "../utils/AppError.js";
import { emitToRole, emitToUser } from "../sockets/socketServer.js";
import { createAndEmitNotification } from "../routes/notificationRoutes.js";

const getAuthoritativePrice = (product) => {
  if (
    product.discountedPrice != null &&
    product.discountedPrice > 0 &&
    product.discountedPrice < product.price
  ) {
    return product.discountedPrice;
  }
  return product.price;
};

export const placeOrder = async (customerId, items) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          stock: { $gte: item.quantity }
        },
        {
          $inc: {
            stock: -item.quantity
          }
        },
        {
          returnDocument: "after",
          session
        }
      );

      if (!product) {
        throw new AppError(
          `Product unavailable or insufficient stock: ${item.productId}`,
          409
        );
      }

      const unitPrice = getAuthoritativePrice(product);
      const itemTotal = unitPrice * item.quantity;

      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        productName: product.name,
        quantity: item.quantity,
        priceAtPurchase: unitPrice
      });
    }

    const [order] = await Order.create(
      [
        {
          customer: customerId,
          items: orderItems,
          totalAmount
        }
      ],
      { session }
    );

    await session.commitTransaction();

    // Real-time notifications (executed after transaction commits!)
    const sellerIds = new Set();
    for (const item of orderItems) {
      const prod = await Product.findById(item.product).select("seller stock name").lean();
      if (prod?.seller) sellerIds.add(prod.seller.toString());
    }

    emitToRole("admin", "order:created", { orderId: order._id, totalAmount });
    for (const sellerId of sellerIds) {
      await createAndEmitNotification({
        recipient: sellerId,
        type: "order",
        title: "New order received",
        message: `Order #${order._id.toString().slice(-6).toUpperCase()} placed (₹${totalAmount}).`,
        relatedType: "Order",
        relatedId: order._id
      });
    }
    emitToUser(customerId, "order:created", { orderId: order._id, totalAmount });

    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

export const getOrdersForUser = async (user) => {
  const filter = user.role === "admin" ? {} : { customer: user.userId };
  return Order.find(filter).sort({ createdAt: -1 });
};

export const getOrderByIdForUser = async (orderId, user) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (user.role !== "admin" && order.customer.toString() !== user.userId) {
    throw new AppError("You are not authorized to view this order", 403);
  }

  return order;
};
