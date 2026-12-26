import dotenv from "dotenv";
import connectDB from "../config/database.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

dotenv.config();

const SEED_USERS = [
  { name: "Vikram Kulkarni", email: "admin@bazaara.in", password: "Password@123", role: "admin", isEmailVerified: true },
  { name: "CraftNest Studio", email: "seller@craftnest.in", password: "Password@123", role: "seller", isEmailVerified: true },
  { name: "SoundWave Electronics", email: "seller@soundwave.in", password: "Password@123", role: "seller", isEmailVerified: true },
  { name: "Aarav Sharma", email: "aarav.sharma@example.in", password: "Password@123", role: "customer", isEmailVerified: true }
];

const SEED_CATEGORIES = [
  { name: "Electronics", slug: "electronics", description: "Audio, wearables and everyday tech", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" },
  { name: "Fashion", slug: "fashion", description: "Handloom apparel and modern essentials", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80" },
  { name: "Home & Kitchen", slug: "home-kitchen", description: "Cookware, coffee gear and storage", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&q=80" },
  { name: "Beauty & Care", slug: "beauty-care", description: "Dermatologist-tested skincare", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=600&q=80" }
];

async function seed() {
  await connectDB();

  const userMap = {};
  for (const data of SEED_USERS) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create(data);
      console.log(`Created user: ${user.email} (${user.role})`);
    } else {
      console.log(`Skipped existing user: ${user.email}`);
    }
    userMap[data.email] = user;
  }

  for (const cat of SEED_CATEGORIES) {
    await Category.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }
  console.log("Categories verified.");

  const products = [
    {
      name: "boAt Nirvana 751 ANC Wireless Headphones",
      description: "Active Noise Cancellation up to 33dB with 65-hour battery life and ASAP fast charge.",
      price: 7990,
      discountedPrice: 3999,
      category: "Electronics",
      brand: "boAt",
      sku: "BOT-7510",
      stock: 34,
      seller: userMap["seller@soundwave.in"]._id,
      status: "active",
      isActive: true,
      colors: ["Midnight Black", "Silver"]
    },
    {
      name: "OnePlus Nord Buds 3 Pro TWS Earbuds",
      description: "49dB hybrid ANC, 12.4mm titanized drivers and dual-device pairing.",
      price: 4299,
      discountedPrice: 3299,
      category: "Electronics",
      brand: "OnePlus",
      sku: "ONE-3302",
      stock: 60,
      seller: userMap["seller@soundwave.in"]._id,
      status: "active",
      isActive: true,
      colors: ["Soft Jade", "Starry Black"]
    },
    {
      name: "Prestige Svachh Tri-Ply Pressure Cooker (5L)",
      description: "Heavy-gauge stainless steel tri-ply construction with induction-compatible base.",
      price: 3895,
      discountedPrice: 2949,
      category: "Home & Kitchen",
      brand: "Prestige",
      sku: "PRE-5005",
      stock: 19,
      seller: userMap["seller@craftnest.in"]._id,
      status: "active",
      isActive: true
    },
    {
      name: "Minimalist 10% Niacinamide Face Serum (30ml)",
      description: "Fragrance-free daily serum formulated with 10% Niacinamide and 1% Zinc.",
      price: 599,
      discountedPrice: 539,
      category: "Beauty & Care",
      brand: "Minimalist",
      sku: "MIN-1030",
      stock: 94,
      seller: userMap["seller@craftnest.in"]._id,
      status: "active",
      isActive: true
    },
    {
      name: "FabIndia Handloom Cotton Kurta",
      description: "Breathable handspun cotton kurta crafted by Jaipur artisans.",
      price: 2499,
      discountedPrice: 1799,
      category: "Fashion",
      brand: "FabIndia",
      sku: "FAB-3014",
      stock: 48,
      seller: userMap["seller@craftnest.in"]._id,
      status: "active",
      isActive: true,
      sizes: ["S", "M", "L", "XL"]
    }
  ];

  for (const prod of products) {
    await Product.updateOne({ sku: prod.sku }, { $setOnInsert: prod }, { upsert: true });
  }
  console.log("Products verified.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
