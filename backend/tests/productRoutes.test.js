import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import { test } from "node:test";
import Product from "../models/Product.js";
import productRoutes from "../routes/productRoutes.js";
import productTestRoutes from "../routes/productTestRoutes.js";
import errorHandler from "../middlewares/errorHandler.js";

const SELLER_ID = "507f1f77bcf86cd799439011";
const OTHER_SELLER_ID = "507f1f77bcf86cd799439012";

const withSellerToken = async (run, role = "seller", userId = SELLER_ID) => {
  const prev = process.env.JWT_ACCESS_SECRET;
  process.env.JWT_ACCESS_SECRET = "test-access-secret";
  const token = jwt.sign({ role }, process.env.JWT_ACCESS_SECRET, {
    subject: userId,
    algorithm: "HS256"
  });
  try {
    await run(token);
  } finally {
    if (prev === undefined) delete process.env.JWT_ACCESS_SECRET;
    else process.env.JWT_ACCESS_SECRET = prev;
  }
};

const withServer = async (run, routes = productRoutes, mountPath = "/") => {
  const app = express();
  app.use(express.json());
  app.use(mountPath, routes);
  app.use(errorHandler);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
};

test("test product route accepts validated product fields and a seller ID", async () => {
  const originalCreate = Product.create;
  let createdProduct;

  Product.create = async (productData) => {
    createdProduct = productData;
    return { _id: "test-product-id", ...productData };
  };

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/test/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Phone",
          description: "Smartphone",
          price: 99,
          discountedPrice: 89,
          category: "Electronics",
          stock: 5,
          sku: "PHO-1234",
          seller: "507f1f77bcf86cd799439011",
          colors: ["black"],
          sizes: ["M"],
          dimensions: { length: 10, width: 5, height: 2 }
        })
      });

      assert.equal(response.status, 201);
      assert.equal(createdProduct.discountedPrice, 89);
      assert.equal(createdProduct.sku, "PHO-1234");
      assert.deepEqual(createdProduct.dimensions, {
        length: 10,
        width: 5,
        height: 2
      });
    }, productTestRoutes, "/api/test/products");
  } finally {
    Product.create = originalCreate;
  }
});

test("main product route creates products with a validated seller reference", async () => {
  const originalCreate = Product.create;
  let createdProduct;

  Product.create = async (productData) => {
    createdProduct = productData;
    return { _id: "test-product-id", ...productData };
  };

  try {
    await withSellerToken(async (token) => {
      await withServer(async (baseUrl) => {
        const unauthRes = await fetch(baseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Phone",
            description: "Smartphone",
            price: 99,
            category: "Electronics",
            stock: 5,
            sku: "PHO-1234",
            seller: SELLER_ID
          })
        });
        assert.equal(unauthRes.status, 401);

        const response = await fetch(baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: "Phone",
            description: "Smartphone",
            price: 99,
            category: "Electronics",
            stock: 5,
            sku: "PHO-1234",
            seller: OTHER_SELLER_ID
          })
        });
        const body = await response.json();

        assert.equal(response.status, 201);
        // Seller role cannot spoof another seller ID on creation
        assert.equal(body.data.seller, SELLER_ID);
        assert.equal(createdProduct.name, "Phone");
      });
    });
  } finally {
    Product.create = originalCreate;
  }
});

test("product-by-ID route validates IDs and uses the service model query", async () => {
  const originalFindById = Product.findById;
  const product = { _id: "507f1f77bcf86cd799439011", name: "Phone" };
  let populatedSeller;

  Product.findById = () => ({
    populate(path, selection) {
      populatedSeller = [path, selection];
      return Promise.resolve(product);
    }
  });

  try {
    await withServer(async (baseUrl) => {
      const invalidResponse = await fetch(`${baseUrl}/not-an-object-id`);
      const validResponse = await fetch(`${baseUrl}/${product._id}`);
      const validBody = await validResponse.json();

      assert.equal(invalidResponse.status, 400);
      assert.equal(validResponse.status, 200);
      assert.equal(validBody.data.name, "Phone");
      assert.deepEqual(populatedSeller, ["seller", "name email"]);
    });
  } finally {
    Product.findById = originalFindById;
  }
});

test("create rejects data missing fields required by the product model", async () => {
  await withSellerToken(async (token) => {
    await withServer(async (baseUrl) => {
      const response = await fetch(baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: "Phone",
          price: 99,
          category: "Electronics",
          stock: 5
        })
      });
      const body = await response.json();

      assert.equal(response.status, 400);
      assert.ok(body.errors.some((error) => error.field === "description"));
      assert.ok(body.errors.some((error) => error.field === "sku"));
    });
  });
});

test("patch rejects protected fields and empty updates", async () => {
  await withSellerToken(async (token) => {
    await withServer(async (baseUrl) => {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      };
      const protectedFieldResponse = await fetch(`${baseUrl}/507f1f77bcf86cd799439011`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ isActive: false })
      });
      const sellerUpdateResponse = await fetch(`${baseUrl}/507f1f77bcf86cd799439011`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ seller: "507f1f77bcf86cd799439012" })
      });
      const statusUpdateResponse = await fetch(`${baseUrl}/507f1f77bcf86cd799439011`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status: "active" })
      });
      const emptyUpdateResponse = await fetch(`${baseUrl}/507f1f77bcf86cd799439011`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({})
      });

      assert.equal(protectedFieldResponse.status, 400);
      assert.equal(sellerUpdateResponse.status, 400);
      assert.equal(statusUpdateResponse.status, 400);
      assert.equal(emptyUpdateResponse.status, 400);
    });
  });
});

test("seller cannot delete another seller's product", async () => {
  const originalFindById = Product.findById;
  Product.findById = () => ({
    populate: async () => ({
      _id: SELLER_ID,
      seller: { _id: OTHER_SELLER_ID, name: "Other Seller" }
    })
  });

  try {
    await withSellerToken(async (token) => {
      await withServer(async (baseUrl) => {
        const res = await fetch(`${baseUrl}/${SELLER_ID}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(res.status, 403);
      });
    });
  } finally {
    Product.findById = originalFindById;
  }
});

test("list rejects limits above the configured maximum", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}?limit=101`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  });
});

test("list returns a bounded page and total count", async () => {
  const originalFind = Product.find;
  const originalCountDocuments = Product.countDocuments;
  let requestedSkip;
  let requestedLimit;
  let requestedFilter;
  let requestedSort;
  let requestedPopulate;

  Product.find = (filter) => {
    requestedFilter = filter;
    return {
      populate(path, selection) {
        requestedPopulate = [path, selection];
        return this;
      },
      sort(value) {
        requestedSort = value;
        return this;
      },
      skip(value) {
        requestedSkip = value;
        return this;
      },
      limit(value) {
        requestedLimit = value;
        return Promise.resolve([{ name: "Phone" }]);
      }
    };
  };

  Product.countDocuments = async (filter) => {
    assert.deepEqual(filter, requestedFilter);
    return 21;
  };

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}?page=2&limit=10&search=phone&category=Electronics&minPrice=10&maxPrice=100&sort=price_asc`
      );
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.data.length, 1);
      assert.equal(body.meta.totalProducts, 21);
      assert.equal(body.meta.totalPages, 3);
      assert.equal(requestedSkip, 10);
      assert.equal(requestedLimit, 10);
      assert.deepEqual(requestedFilter, {
        isActive: true,
        name: { $regex: "phone", $options: "i" },
        category: { $regex: "^Electronics$", $options: "i" },
        price: { $gte: 10, $lte: 100 }
      });
      assert.deepEqual(requestedSort, { price: 1 });
      assert.deepEqual(requestedPopulate, ["seller", "name email"]);
    });
  } finally {
    Product.find = originalFind;
    Product.countDocuments = originalCountDocuments;
  }
});

test("search route builds active product filters and populates the seller", async () => {
  const originalFind = Product.find;
  let requestedFilter;
  let requestedSort;
  let requestedPopulate;
  const products = [{ name: "Phone" }];

  Product.find = (filter) => {
    requestedFilter = filter;
    return {
      sort(value) {
        requestedSort = value;
        return this;
      },
      populate(path, selection) {
        requestedPopulate = [path, selection];
        return Promise.resolve(products);
      }
    };
  };

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/search?search=phone.*&category=Electronics&brand=Apple&minPrice=30000&maxPrice=100000&sort=price_asc`
      );
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.deepEqual(body.data, products);
      assert.equal(body.meta.count, 1);
      assert.deepEqual(requestedFilter, {
        isActive: true,
        name: { $regex: "phone\\.\\*", $options: "i" },
        category: "Electronics",
        brand: "Apple",
        price: { $gte: 30000, $lte: 100000 }
      });
      assert.deepEqual(requestedSort, { price: 1 });
      assert.deepEqual(requestedPopulate, ["seller", "name email"]);
    });
  } finally {
    Product.find = originalFind;
  }
});

test("search route rejects invalid price ranges", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/search?minPrice=100&maxPrice=10`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.message, "Invalid price range");
  });
});

test("database failures return a generic server error", async () => {
  const originalFind = Product.find;
  const originalConsoleError = console.error;
  Product.find = () => {
    throw new Error("private database detail");
  };
  console.error = () => {};

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(baseUrl);
      const body = await response.json();

      assert.equal(response.status, 500);
      assert.equal(body.message, "Internal Server Error");
      assert.equal(body.message.includes("private database detail"), false);
    });
  } finally {
    Product.find = originalFind;
    console.error = originalConsoleError;
  }
});
