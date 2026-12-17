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
import {
    createProductSchema,
    updateProductSchema,
    productListQuerySchema,
    productSearchQuerySchema,
    productIdParamsSchema,
    sellerAnalyticsParamsSchema
} from "../validators/productValidator.js";

const router = express.Router();
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";
/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Products fetched successfully
 *       500:
 *         description: Internal server error
 */
router.get("/", validate(productListQuerySchema, "query"), getAllProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product fetched successfully
 *       404:
 *         description: Product not found
 */


/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - category
 *               - stock
 *               - sku
 *             properties:
 *               name:
 *                 type: string
 *                 example: Samsung Galaxy
 *               description:
 *                 type: string
 *                 example: Android smartphone
 *               price:
 *                 type: number
 *                 example: 45000
 *               category:
 *                 type: string
 *                 example: Electronics
 *               stock:
 *                 type: integer
 *                 example: 20
 *               sku:
 *                 type: string
 *                 example: SAM-1234
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Invalid product data
 */



router.post(
    "/",
    validate(createProductSchema),
    createProduct
);

router.get(
  "/seller/:sellerId/analytics",
  validate(sellerAnalyticsParamsSchema, "params"),
  getSellerAnalytics
);

router.get(
    "/search",
    validate(productSearchQuerySchema, "query"),
    getFilteredProductsController
);
router.get("/:id", validate(productIdParamsSchema, "params"), getProductById);
router.put(
    "/:id",
    validate(productIdParamsSchema, "params"),
    validate(updateProductSchema),
    updateProduct
);
router.patch(
    "/:id",
    validate(productIdParamsSchema, "params"),
    validate(updateProductSchema),
    patchProduct
);

router.post(
  "/",
  authMiddleware,
  authorize("seller", "admin"),
  createProduct
);

router.patch(
  "/:id",
  authMiddleware,
  authorize("seller", "admin"),
  updateProduct
);

router.delete(
  "/:id",
  authMiddleware,
  authorize("seller", "admin"),
  deleteProduct
);
router.delete("/:id", validate(productIdParamsSchema, "params"), deleteProduct);

export default router;