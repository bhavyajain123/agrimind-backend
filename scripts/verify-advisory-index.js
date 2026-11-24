
import "dotenv/config";
import mongoose from "mongoose";
import Advisory from "../src/modules/crop-advisories/advisory.model.js";

const verifyIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully.");

    await Advisory.createIndexes();

    const indexes = await Advisory.collection.indexes();

    console.log("\nAdvisory collection indexes:");

    indexes.forEach((index) => {
      console.log({
        name: index.name,
        key: index.key,
        unique: index.unique || false,
      });
    });

    const uniqueIndex = indexes.find(
      (index) =>
        index.name === "unique_farmer_recommendation_advisory"
    );

    if (uniqueIndex?.unique) {
      console.log("\nSUCCESS: Unique compound index is active.");
    } else {
      console.log("\nERROR: Unique compound index not found.");
    }
  } catch (error) {
    console.error("Index verification failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

verifyIndex();
