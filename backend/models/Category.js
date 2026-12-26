import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    image: { type: String, trim: true, default: "" },
    parentCategory: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

categorySchema.index({ parentCategory: 1, isActive: 1 });

export default mongoose.model("Category", categorySchema);
