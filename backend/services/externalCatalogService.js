import Category from "../models/Category.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const DEFAULT_API_URL = "https://dummyjson.com/products";
const DEFAULT_INR_RATE = Number(process.env.USD_TO_INR_RATE || 84);

const CATEGORY_MAP = {
  smartphones: { name: "Electronics", slug: "electronics" },
  laptops: { name: "Electronics", slug: "electronics" },
  tablets: { name: "Electronics", slug: "electronics" },
  "mobile-accessories": { name: "Electronics", slug: "electronics" },
  mens: { name: "Fashion", slug: "fashion" },
  "mens-shirts": { name: "Fashion", slug: "fashion" },
  "womens-dresses": { name: "Fashion", slug: "fashion" },
  tops: { name: "Fashion", slug: "fashion" },
  "mens-shoes": { name: "Footwear", slug: "footwear" },
  "womens-shoes": { name: "Footwear", slug: "footwear" },
  "mens-watches": { name: "Watches", slug: "watches" },
  "womens-watches": { name: "Watches", slug: "watches" },
  "womens-bags": { name: "Bags & Travel", slug: "bags-travel" },
  "womens-jewellery": { name: "Fashion", slug: "fashion" },
  sunglasses: { name: "Fashion", slug: "fashion" },
  beauty: { name: "Beauty & Care", slug: "beauty-care" },
  "skin-care": { name: "Beauty & Care", slug: "beauty-care" },
  fragrances: { name: "Beauty & Care", slug: "beauty-care" },
  furniture: { name: "Home & Kitchen", slug: "home-kitchen" },
  "home-decoration": { name: "Home & Kitchen", slug: "home-kitchen" },
  "kitchen-accessories": { name: "Home & Kitchen", slug: "home-kitchen" },
  groceries: { name: "Home & Kitchen", slug: "home-kitchen" },
  "sports-accessories": { name: "Sports & Fitness", slug: "sports-fitness" },
  vehicle: { name: "Sports & Fitness", slug: "sports-fitness" },
  motorcycle: { name: "Sports & Fitness", slug: "sports-fitness" }
};

const mapCategory = (rawSlug = "") => {
  const key = rawSlug.toLowerCase();
  if (CATEGORY_MAP[key]) return CATEGORY_MAP[key];
  const label = key
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ") || "General";
  return { name: label, slug: key || "general" };
};

const buildSku = (id) => `DMJ-${String(id).padStart(4, "0").slice(-4)}`;

export const syncExternalProducts = async ({ limit = 60, fallbackSellerId = null } = {}) => {
  const apiUrl = process.env.EXTERNAL_PRODUCTS_API_URL || DEFAULT_API_URL;
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 60));

  const response = await fetch(`${apiUrl}?limit=${safeLimit}`, {
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new AppError(`External product API responded with status ${response.status}`, 502);
  }

  const payload = await response.json();
  const externalItems = Array.isArray(payload?.products) ? payload.products : [];

  if (externalItems.length === 0) {
    throw new AppError("External product API returned no products", 502);
  }

  let sellers = await User.find({ role: "seller" }).select("_id").lean();
  if (sellers.length === 0 && fallbackSellerId) {
    sellers = [{ _id: fallbackSellerId }];
  }
  if (sellers.length === 0) {
    throw new AppError("No seller account exists in MongoDB. Create or seed a seller first.", 400);
  }

  const categorySeen = new Map();
  let inserted = 0;
  let updated = 0;

  for (let idx = 0; idx < externalItems.length; idx += 1) {
    const item = externalItems[idx];
    const mappedCat = mapCategory(item.category);

    const images = Array.isArray(item.images) && item.images.length > 0
      ? item.images.filter((url) => typeof url === "string" && url.startsWith("http"))
      : [];
    if (item.thumbnail && !images.includes(item.thumbnail)) {
      images.unshift(item.thumbnail);
    }

    if (!categorySeen.has(mappedCat.slug)) {
      categorySeen.set(mappedCat.slug, {
        name: mappedCat.name,
        slug: mappedCat.slug,
        description: `Curated ${mappedCat.name} products`,
        image: images[0] || ""
      });
    }

    const mrpInr = Math.max(99, Math.round((Number(item.price) || 10) * DEFAULT_INR_RATE));
    const discountPct = Number(item.discountPercentage) || 0;
    const discountedPrice =
      discountPct > 1 && discountPct < 90
        ? Math.max(49, Math.round(mrpInr * (1 - discountPct / 100)))
        : undefined;

    const externalId = `dummyjson:${item.id}`;
    const sku = buildSku(item.id);
    const sellerId = sellers[idx % sellers.length]._id;

    const doc = {
      name: String(item.title || "Imported Product").trim().slice(0, 100),
      description: String(item.description || item.title || "Quality marketplace product").trim().slice(0, 2000),
      price: mrpInr,
      ...(discountedPrice && discountedPrice < mrpInr ? { discountedPrice } : {}),
      category: mappedCat.name,
      brand: item.brand ? String(item.brand).trim() : undefined,
      sku,
      stock: Math.max(0, Math.round(Number(item.stock) || 10)),
      images,
      rating: Math.min(5, Math.max(0, Number(item.rating) || 0)),
      reviewCount: Array.isArray(item.reviews) ? item.reviews.length : 0,
      seller: sellerId,
      externalId,
      status: "active",
      isActive: true,
      ...(item.dimensions && {
        dimensions: {
          length: Math.max(0, Number(item.dimensions.depth) || 0),
          width: Math.max(0, Number(item.dimensions.width) || 0),
          height: Math.max(0, Number(item.dimensions.height) || 0)
        }
      })
    };

    const existing = await Product.findOne({ $or: [{ externalId }, { sku }] });
    if (existing) {
      await Product.updateOne({ _id: existing._id }, { $set: doc });
      updated += 1;
    } else {
      await Product.create(doc);
      inserted += 1;
    }
  }

  for (const cat of categorySeen.values()) {
    await Category.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }

  return {
    source: apiUrl,
    fetched: externalItems.length,
    inserted,
    updated,
    categoriesSynced: categorySeen.size
  };
};
