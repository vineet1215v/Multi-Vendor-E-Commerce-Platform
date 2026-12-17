
import * as productService from "../services/productService.js";
import AppError from "../utils/AppError.js";
import logger from "../utils/logger.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getAllProducts = async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await productService.getAllProducts(req.validatedQuery);

    return sendSuccess(res, {
        statusCode: 200,
        message: "Products fetched successfully",
        data: result.products,
        meta: {
            totalProducts: result.totalProducts,
            currentPage: page,
            totalPages: Math.ceil(result.totalProducts / limit),
            limit
        }
    });

};
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.validatedParams;

    const product = await productService.getProductById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res) => {
    const product = await productService.createProduct(req.body);

    logger.info(`Product created: ${product.name}`);

    return sendSuccess(res, {
        statusCode: 201,
        message: "Product created successfully",
        data: product
    });
};

export const updateProduct = async (req, res) => {
    const { id } = req.validatedParams;

    const product = await productService.updateProduct(
        id,
        req.body
    );

    if (!product) {
        throw new AppError("Product not found", 404);
    }

    return sendSuccess(res, {
        message: "Product updated successfully",
        data: product
    });
};

export const patchProduct = async (req, res) => {
    const { id } = req.validatedParams;

    const product = await productService.patchProduct(id, req.body);

    if (!product) {
        throw new AppError("Product not found", 404);
    }

    return sendSuccess(res, {
        message: "Product partially updated successfully",
        data: product
    });
};


export const deleteProduct = async (req, res) => {
    const { id } = req.validatedParams;

    const product = await productService.deleteProduct(id);

    if (!product) {
        throw new AppError("Product not found", 404);
    }

    return sendSuccess(res, {
        message: "Product deleted successfully",
        data: product
    });



};



export const getFilteredProductsController = async (req, res, next) => {
    try {
        const products = await productService.getFilteredProducts(
            req.validatedQuery
        );

        return sendSuccess(res, {
            message: "Filtered products fetched successfully",
            data: products,
            meta: { count: products.length }
        });
    } catch (error) {
        return next(error);
    }
};

export const getSellerAnalytics = async (req, res, next) => {
  try {

    const { sellerId } = req.validatedParams;

    const analytics = await productService.getSellerProductAnalytics(
      sellerId
    );

    res.status(200).json({
      success: true,
      data: analytics
    });

  } catch (error) {
    next(error);
  }
};