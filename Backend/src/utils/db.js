import mongoose from "mongoose";

export const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (typeof uri !== "string" || !uri.trim()) {
    throw new Error("MONGODB_URI must be configured before starting the API");
  }

  await mongoose.connect(uri);
};
