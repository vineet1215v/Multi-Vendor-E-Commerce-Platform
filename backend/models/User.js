import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false
    },
    passwordResetTokenHash: {
      type: String,
      select: false
    },

    passwordResetExpires: {
      type: Date,
      select: false
    },

    isEmailVerified: {
    type: Boolean,
    default: false
    },

    emailVerificationTokenHash: {
      type: String,
      select: false
    },

  emailVerificationExpires: {
    type: Date,
    select: false
  },
    
    role: {
      type: String,
      enum: ["customer", "seller", "admin"],
      default: "customer"
    }
  },
  {
    timestamps: true
  }
);

userSchema.pre("save", async function () {   //middleware
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (
  candidatePassword
) {
  return bcrypt.compare(
    candidatePassword,
    this.password
  );
};

const User = mongoose.model("User", userSchema);

export default User;