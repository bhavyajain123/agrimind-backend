
import "dotenv/config";
import mongoose from "mongoose";
import Advisory from "../src/modules/crop-advisories/advisory.model.js";

const testUniqueIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");

    const existingAdvisory = await Advisory.findById(
      "6b02957948abb98e47a51629"
    );

    if (!existingAdvisory) {
      throw new Error("Existing advisory not found.");
    }

    const duplicateData = existingAdvisory.toObject();

    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    delete duplicateData.__v;

    try {
      await Advisory.create(duplicateData);

      console.log("ERROR: Duplicate advisory was inserted.");
    } catch (error) {
      if (error.code === 11000) {
        console.log("SUCCESS: MongoDB rejected duplicate advisory.");
        console.log("Duplicate key error code:", error.code);
      } else {
        throw error;
      }
    }

    const count = await Advisory.countDocuments({
      farmer: existingAdvisory.farmer,
      recommendation: existingAdvisory.recommendation,
    });

    console.log("Final advisory count:", count);
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

testUniqueIndex();
