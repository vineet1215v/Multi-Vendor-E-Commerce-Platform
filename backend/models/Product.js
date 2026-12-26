import mongoose from "mongoose";

const dimensionsSchema = new mongoose.Schema(
  {
    length: {
      type: Number,
      min: [0, "Length cannot be negative"]
    },

    width: {
      type: Number,
      min: [0, "Width cannot be negative"]
    },

    height: {
      type: Number,
      min: [0, "Height cannot be negative"]
    }
  },
  {
    _id: false
  }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"]
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"]
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0.01, "Price must be greater than zero"],
      max: [10000000, "Price exceeds the allowed limit"]
    },

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Seller is required"]
    },

    discountedPrice: {
      type: Number,
      min: [0.01, "Discounted price must be greater than zero"]
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    stock: {
      type: Number,
      required: true,
      min: [0, "Stock cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Stock must be an integer"
      },
      default: 0
    },

    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      trim: true,
      uppercase: true,
      match: [
        /^[A-Z]{3}-[0-9]{4}$/,
        "SKU must follow the format ABC-1234"
      ]
    },

    brand: {
      type: String,
      trim: true
    },

    images: {
      type: [String],
      default: []
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },

    reviewCount: {
      type: Number,
      min: 0,
      default: 0
    },

    externalId: {
      type: String,
      trim: true
    },

    colors: {
      type: [String],
      default: []
    },

    sizes: {
      type: [String],
      enum: ["XS", "S", "M", "L", "XL", "XXL"],
      default: []
    },

    dimensions: {
      type: dimensionsSchema
    },

    status: {
      type: String,
      enum: ["active", "draft", "archived"],
      default: "draft"
    },

    isActive: {
      type: Boolean,
      default: true
    }

  },

  {
    timestamps: true
  }
);

productSchema.pre("validate", function() {
  if (
    this.discountedPrice != null &&
    this.discountedPrice >= this.price
  ) {
    this.invalidate(
      "discountedPrice",
      "Discounted price must be less than regular price"
    );
  }
});


//indexing for faster search

// Single-field index
productSchema.index({ price: 1 });

// Compound index
productSchema.index({     // in category field the price of each product in the sorting order ,1 -- refers to ascending order
  category: 1,
  price: 1
});

// Seller product listing
productSchema.index({
  seller: 1,
  createdAt: -1
});

// Text search
productSchema.index({
  name: "text",
  description: "text"
});

// Idempotent external catalog sync lookup
productSchema.index(
  { externalId: 1 },
  { unique: true, sparse: true }
);




const Product = mongoose.model("Product", productSchema);

export default Product;