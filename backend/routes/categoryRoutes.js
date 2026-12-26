import express from "express";
import { z } from "zod";
import Category from "../models/Category.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import validate from "../middlewares/validate.js";
import AppError from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";

const router = express.Router();
const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");
const idParams = z.object({ id: mongoId }).strict();

const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().toLowerCase().min(2).max(80).optional(),
  description: z.string().trim().max(500).optional(),
  image: z.string().trim().optional(),
  parentCategory: mongoId.nullable().optional(),
  isActive: z.boolean().optional()
}).strict();

const updateCategorySchema = createCategorySchema.partial().strict().refine(
  (v) => Object.keys(v).length > 0,
  { message: "Provide at least one field to update" }
);

const toSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

router.get("/", async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
    return sendSuccess(res, {
      message: "Categories fetched successfully",
      data: categories,
      meta: { count: categories.length }
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", validate(idParams, "params"), async (req, res, next) => {
  try {
    const category = await Category.findById(req.validatedParams.id).lean();
    if (!category) throw new AppError("Category not found", 404);
    return sendSuccess(res, { message: "Category fetched successfully", data: category });
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/",
  authMiddleware,
  authorize("admin"),
  validate(createCategorySchema),
  async (req, res, next) => {
    try {
      const slug = req.body.slug || toSlug(req.body.name);
      const category = await Category.create({ ...req.body, slug });
      return sendSuccess(res, {
        statusCode: 201,
        message: "Category created successfully",
        data: category
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/:id",
  authMiddleware,
  authorize("admin"),
  validate(idParams, "params"),
  validate(updateCategorySchema),
  async (req, res, next) => {
    try {
      const updates = { ...req.body };
      if (updates.name && !updates.slug) updates.slug = toSlug(updates.name);
      const category = await Category.findByIdAndUpdate(
        req.validatedParams.id,
        { $set: updates },
        { returnDocument: "after", runValidators: true }
      );
      if (!category) throw new AppError("Category not found", 404);
      return sendSuccess(res, { message: "Category updated successfully", data: category });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  "/:id",
  authMiddleware,
  authorize("admin"),
  validate(idParams, "params"),
  async (req, res, next) => {
    try {
      const category = await Category.findByIdAndDelete(req.validatedParams.id);
      if (!category) throw new AppError("Category not found", 404);
      return sendSuccess(res, { message: "Category deleted successfully", data: category });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
