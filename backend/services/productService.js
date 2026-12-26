import mongoose from "mongoose";
import Product from "../models/Product.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const CATEGORY_SLUG_MAP = {
    "home-kitchen": "Home & Kitchen",
    "beauty-care": "Beauty & Care",
    "bags-travel": "Bags & Travel",
    "sports-fitness": "Sports & Fitness",
    electronics: "Electronics",
    fashion: "Fashion",
    footwear: "Footwear",
    watches: "Watches"
};

const normalizeCategoryFilter = (raw) => {
    const trimmed = String(raw || "").trim();
    const mapped = CATEGORY_SLUG_MAP[trimmed.toLowerCase()];
    return mapped || trimmed;
};

export const getAllProducts = async (query) => {
    const filter = { isActive: true };

    if (query.search) {
        filter.name = { $regex: escapeRegex(query.search), $options: "i" };
    }

    if (query.category) {
        const resolvedCategory = normalizeCategoryFilter(query.category);
        filter.category = {
            $regex: `^${escapeRegex(resolvedCategory)}$`,
            $options: "i"
        };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        filter.price = {};

        if (query.minPrice !== undefined) {
            filter.price.$gte = query.minPrice;
        }

        if (query.maxPrice !== undefined) {
            filter.price.$lte = query.maxPrice;
        }
    }

    const sortOptions = {
        price_asc: { price: 1 },
        price_desc: { price: -1 },
        newest: { createdAt: -1 }
    };
    const sort = sortOptions[query.sort] || { createdAt: -1 };
    const skip = (query.page - 1) * query.limit;

    const [products, totalProducts] = await Promise.all([
        Product.find(filter)
            .populate("seller", "name email")
            .sort(sort)
            .skip(skip)
            .limit(query.limit),
        Product.countDocuments(filter)
    ]);

    return { products, totalProducts };
};

export const getFilteredProducts = async (queryParams) => {
    const {
        search,
        category,
        brand,
        minPrice,
        maxPrice,
        sort: sortParam
    } = queryParams;

    const filter = { isActive: true };

    if (search) {
        filter.name = {
            $regex: escapeRegex(search),
            $options: "i"
        };
    }

    if (category) {
        filter.category = category;
    }

    if (brand) {
        filter.brand = brand;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};

        if (minPrice !== undefined) {
            filter.price.$gte = minPrice;
        }

        if (maxPrice !== undefined) {
            filter.price.$lte = maxPrice;
        }
    }

    const sortOptions = {
        price_asc: { price: 1 },
        price_desc: { price: -1 },
        newest: { createdAt: -1 }
    };
    const sort = sortOptions[sortParam] || { createdAt: -1 };

    return Product.find(filter)
        .sort(sort)
        .populate("seller", "name email");
};

export const getSellerProductAnalytics = async (sellerId) => {

  const result = await Product.aggregate([
    {
      $match: {
        seller: new mongoose.Types.ObjectId(sellerId),
        isActive: true
      }
    },
    {
      $group: {
        _id: "$seller",

        totalProducts: {
          $sum: 1
        },

        totalStock: {
          $sum: "$stock"
        },

        averagePrice: {
          $avg: "$price"
        },

        minimumPrice: {
          $min: "$price"
        },

        maximumPrice: {
          $max: "$price"
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalProducts: 1,
        totalStock: 1,
        averagePrice: {
          $round: ["$averagePrice", 2]
        },
        minimumPrice: 1,
        maximumPrice: 1
      }
    }
  ]);

  return result[0] || {
    totalProducts: 0,
    totalStock: 0,
    averagePrice: 0,
    minimumPrice: 0,
    maximumPrice: 0
  };
};






export const getProductById = (id) => Product.findById(id)
    .populate("seller", "name email");

export const createProduct = async (productData) => {
    const product = await Product.create(productData);
    return product;
};

export const updateProduct = async (id, productData) => {
    const product = await Product.findByIdAndUpdate(
        id,
        { $set: productData },
        { returnDocument: "after", runValidators: true }
    ).populate("seller", "name email");

    return product;
};

export const patchProduct = updateProduct;

export const deleteProduct = (id) => Product.findByIdAndDelete(id);
