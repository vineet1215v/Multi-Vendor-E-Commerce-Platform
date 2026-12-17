import mongoose from "mongoose";

import Product from "../models/Product.js";
import Order from "../models/Order.js";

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
          new: true,
          session
        }
      );

      if (!product) {
        throw new Error(
          `Product unavailable or insufficient stock: ${item.productId}`
        );
      }

      const itemTotal = product.price * item.quantity;

      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        productName: product.name,
        quantity: item.quantity,
        priceAtPurchase: product.price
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

    return order;

  } catch (error) {

    await session.abortTransaction();

    throw error;

  } finally {

    await session.endSession();

  }
};