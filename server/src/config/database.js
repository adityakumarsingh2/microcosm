import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error("MONGO_URI is not set. Cannot start server without a database connection.");
  }

  await mongoose.connect(env.mongoUri);
  console.log("MongoDB connected");
}
