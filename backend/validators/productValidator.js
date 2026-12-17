import { z } from "zod";

const priceQueryParam = z.string()
    .trim()
    .min(1, "Invalid price range")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, {
        message: "Invalid price range"
    })
    .transform(Number)
    .optional();

const productFilterFields = {
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    minPrice: priceQueryParam,
    maxPrice: priceQueryParam,
    sort: z.enum(["price_asc", "price_desc", "newest"]).optional()
};

const withValidPriceRange = (schema) => schema.refine(
    ({ minPrice, maxPrice }) =>
        minPrice === undefined ||
        maxPrice === undefined ||
        minPrice <= maxPrice,
    {
        message: "Invalid price range",
        path: ["maxPrice"]
    }
);

export const productListQuerySchema = withValidPriceRange(
    z.object({
        ...productFilterFields,
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10)
    }).strict()
);

export const productSearchQuerySchema = withValidPriceRange(
    z.object({
        ...productFilterFields,
        brand: z.string().trim().optional()
    }).strict()
);

const mongoId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");

export const productIdParamsSchema = z.object({
    id: mongoId
}).strict();

export const sellerAnalyticsParamsSchema = z.object({
    sellerId: mongoId
}).strict();

export const createProductSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Product name must contain at least 2 characters")
        .max(100),

    description: z.string()
        .min(1)
        .max(2000),

    price: z.number()
        .positive("Price must be greater than zero")
        .max(10000000),

    discountedPrice: z.number()
        .positive()
        .optional(),

    category: z.string()
        .trim()
        .min(2, "Category is required"),

    stock: z.number()
        .int("Stock must be an integer")
        .min(0, "Stock cannot be negative"),

    sku: z.string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}-[0-9]{4}$/, "SKU must follow the format ABC-1234"),

    seller: z.string()
        .regex(/^[a-f\d]{24}$/i, "Seller must be a valid MongoDB ID"),

    brand: z.string().trim().optional(),
    colors: z.array(z.string()).optional(),
    sizes: z.array(z.enum(["XS", "S", "M", "L", "XL", "XXL"])).optional(),
    dimensions: z.object({
        length: z.number().min(0).optional(),
        width: z.number().min(0).optional(),
        height: z.number().min(0).optional()
    }).strict().optional()
}).strict();

export const updateProductSchema = createProductSchema
    .omit({ seller: true })
    .partial()
    .strict()
    .refine((product) => Object.keys(product).length > 0, {
        message: "Provide at least one field to update"
    });