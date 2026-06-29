import mongoose from "mongoose";
import { config } from "./index.js";

/**
 * Connects to MongoDB using MONGO_URI from the environment (via config).
 * @returns {Promise<typeof mongoose>}
 */
export async function connectDB() {
  const uri = config.mongoUri;

  if (!uri?.trim()) {
    const err = new Error(
      "MONGO_URI is required in production. Set it in your .env file."
    );
    console.error(err.message);
    throw err;
  }

  try {
    const conn = await mongoose.connect(uri);

    console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);

    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected");
    });

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB runtime error:", err.message);
    });

    return conn;
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
}
