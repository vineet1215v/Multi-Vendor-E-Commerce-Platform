import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  patchProduct,
  deleteProduct,
  getFilteredProductsController,
  getSellerAnalytics
} from "../controllers/productController.js";
import validate from "../middlewares/validate.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
import {
  createProductSchema,
  updateProductSchema,
  productListQuerySchema,
  productSearchQuerySchema,
  productIdParamsSchema,
  sellerAnalyticsParamsSchema
} from "../validators/productValidator.js";

const router = express.Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all active products (paginated)
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Products fetched successfully
 */
router.get("/", validate(productListQuerySchema, "query"), getAllProducts);

router.get(
  "/search",
  validate(productSearchQuerySchema, "query"),
  getFilteredProductsController
);

router.get(
  "/seller/:sellerId/analytics",
  authMiddleware,
  authorize("seller", "admin"),
  validate(sellerAnalyticsParamsSchema, "params"),
  getSellerAnalytics
);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 */
router.get("/:id", validate(productIdParamsSchema, "params"), getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a new product (Seller or Admin)
 *     tags: [Products]
 */
router.post(
  "/",
  authMiddleware,
  authorize("seller", "admin"),
  validate(createProductSchema),
  createProduct
);

router.put(
  "/:id",
  authMiddleware,
  authorize("seller", "admin"),
  validate(productIdParamsSchema, "params"),
  validate(updateProductSchema),
  updateProduct
);

router.patch(
  "/:id",
  authMiddleware,
  authorize("seller", "admin"),
  validate(productIdParamsSchema, "params"),
  validate(updateProductSchema),
  patchProduct
);

router.delete(
  "/:id",
  authMiddleware,
  authorize("seller", "admin"),
  validate(productIdParamsSchema, "params"),
  deleteProduct
);

export default router;
