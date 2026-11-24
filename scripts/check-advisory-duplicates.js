
import "dotenv/config";
import mongoose from "mongoose";
import Advisory from "../src/modules/crop-advisories/advisory.model.js";

const checkDuplicates = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully.");

    const duplicates = await Advisory.aggregate([
      {
        $group: {
          _id: {
            farmer: "$farmer",
            recommendation: "$recommendation",
          },
          count: { $sum: 1 },
          advisoryIds: { $push: "$_id" },
          latestCreatedAt: { $max: "$createdAt" },
        },
      },
      {
        $match: {
          count: { $gt: 1 },
        },
      },
    ]);

    if (duplicates.length === 0) {
      console.log("No duplicate advisories found.");
    } else {
      console.log("Duplicate advisory records found:");
      console.log(JSON.stringify(duplicates, null, 2));
    }
  } catch (error) {
    console.error("Duplicate check failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

checkDuplicates();
