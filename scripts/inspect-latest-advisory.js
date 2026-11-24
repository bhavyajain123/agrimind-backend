
import "dotenv/config";
import mongoose from "mongoose";
import Advisory from "../src/modules/crop-advisories/advisory.model.js";

const inspectAdvisory = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const advisory = await Advisory.findById(
      "6b02957948abb98e47a51629"
    ).lean();

    if (!advisory) {
      console.log("Advisory not found.");
      return;
    }

    console.log(
      "Latest advisory record:",
      JSON.stringify(advisory, null, 2)
    );
  } catch (error) {
    console.error("Inspection failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

inspectAdvisory();
