import mongoose from "mongoose";

/**
 * Connects to MongoDB using the URI from environment variables.
 * Throws on failure so the caller (startServer) can handle it.
 */
export const connectDB = async () => {
  const uri = process.env.MONGO_DB_URI;

  if (!uri) {
    throw new Error(
      "MONGO_DB_URI is not defined. Please set it in your .env file.",
    );
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB connected at: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    throw error; // Let the caller decide whether to exit
  }
};
