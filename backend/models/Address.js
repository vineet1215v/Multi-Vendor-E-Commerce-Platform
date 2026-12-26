import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"] },
    addressLine: { type: String, required: true, trim: true, maxlength: 240 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    pincode: { type: String, required: true, trim: true, match: [/^\d{6}$/, "Enter a valid 6-digit PIN code"] },
    type: { type: String, enum: ["Home", "Work"], default: "Home" },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Address", addressSchema);
