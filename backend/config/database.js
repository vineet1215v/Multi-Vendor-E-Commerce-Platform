import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured in the environment.");
  }

  const connection = await mongoose.connect(uri);

  console.log(`MongoDB Connected: ${connection.connection.host}`);
};

export default connectDB;