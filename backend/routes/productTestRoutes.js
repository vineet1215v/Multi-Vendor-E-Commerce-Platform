import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  patchProduct,
  deleteProduct
} from "../controllers/productController.js";
import validate from "../middlewares/validate.js";
import {
  createProductSchema,
  updateProductSchema,
  productListQuerySchema,
  productIdParamsSchema
} from "../validators/productValidator.js";

const router = express.Router();

router.post("/", validate(createProductSchema), createProduct);
router.get("/", validate(productListQuerySchema, "query"), getAllProducts);
router.get(
  "/:id",
  validate(productIdParamsSchema, "params"),
  getProductById
);
router.patch(
  "/:id",
  validate(productIdParamsSchema, "params"),
  validate(updateProductSchema),
  patchProduct
);
router.delete(
  "/:id",
  validate(productIdParamsSchema, "params"),
  deleteProduct
);

export default router;
