import { z } from "zod";

const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: mongoId,
        quantity: z.number().int("Quantity must be an integer").min(1, "Minimum quantity is 1").max(100, "Maximum quantity per item is 100")
      }).strict()
    )
    .min(1, "Order must contain at least one item")
    .max(50, "Order cannot exceed 50 line items")
}).strict();

export const orderIdParamsSchema = z.object({
  id: mongoId
}).strict();
