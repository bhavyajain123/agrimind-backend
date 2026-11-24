
import mongoose from "mongoose";
import env from "./environment.js";
import logger from "./logger.js";

const connectDatabase = async () => {
  try {
    const connection = await mongoose.connect(env.MONGODB_URI);

    logger.info(
      `MongoDB connected successfully: ${connection.connection.host}`
    );

  } catch (error) {
    logger.error("MongoDB connection failed", {
      error: error.message,
    });

    throw error;
  }
};

export default connectDatabase;
