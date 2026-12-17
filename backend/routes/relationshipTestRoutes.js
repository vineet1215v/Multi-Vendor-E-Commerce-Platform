import express from "express";
import mongoose from "mongoose";

import User from "../models/User.js";
import Product from "../models/Product.js";

const router = express.Router();


// GET ALL PRODUCTS WITH SELLER DETAILS
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name email role");

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET SINGLE PRODUCT WITH SELLER DETAILS
router.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("seller", "name email role");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});



// CREATE TEST SELLER
router.post("/seller", async (req, res) => {
  try {
    const seller = await User.create({
      name: "ABC Electronics",
      email: "seller@example.com",
      role: "seller"
    });

    res.status(201).json({
      success: true,
      data: seller
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// CREATE PRODUCT FOR SELLER
router.post("/product", async (req, res) => {
  try {
    const { sellerId, ...productData } = req.body;

    if (!mongoose.isObjectIdOrHexString(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID"
      });
    }

    const seller = await User.findById(sellerId);

    if (!seller || seller.role !== "seller") {
      return res.status(404).json({
        success: false,
        message: "Valid seller not found"
      });
    }

    const product = await Product.create({
      ...productData,
      seller: seller._id
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

export default router;