
import "dotenv/config";
import mongoose from "mongoose";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import Advisory from "../src/modules/crop-advisories/advisory.model.js";

const farmerId = "6b007e2a2ac3433d911a938d";
const recommendationId = "6b028ece01492451a0bb0cd4";

const keepAdvisoryId = "6b02957948abb98e47a51629";

const duplicateIds = [
  "6b02909ac1109a403a75c813",
  "6b02923008c19cf9f95116f4",
  "6b02937cb40c3dfdcdd179c8",
  "6b0294451a4ac73713921e47",
];

const cleanupDuplicates = async () => {
  const rl = readline.createInterface({ input, output });

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully.");


    const latestAdvisory = await Advisory.findOne({
      _id: keepAdvisoryId,
      farmer: farmerId,
      recommendation: recommendationId,
    });

    if (!latestAdvisory) {
      throw new Error("Latest advisory not found. Cleanup cancelled.");
    }


    const oldAdvisories = await Advisory.find({
      _id: { $in: duplicateIds },
      farmer: farmerId,
      recommendation: recommendationId,
    }).select("_id");

    if (oldAdvisories.length !== duplicateIds.length) {
      throw new Error(
        `Expected ${duplicateIds.length} old records, found ${oldAdvisories.length}. Cleanup cancelled.`
      );
    }

    console.log("\nLatest advisory will be preserved:");
    console.log(keepAdvisoryId);

    console.log("\nThe following four records will be deleted:");
    oldAdvisories.forEach((advisory) => {
      console.log(advisory._id.toString());
    });

    const confirmation = await rl.question(
      "\nType DELETE-4-DUPLICATES to confirm: "
    );

    if (confirmation !== "DELETE-4-DUPLICATES") {
      console.log("\nCleanup cancelled. No records were deleted.");
      return;
    }

    const result = await Advisory.deleteMany({
      _id: { $in: duplicateIds },
      farmer: farmerId,
      recommendation: recommendationId,
      _id: { $in: duplicateIds },
    });

    console.log(`\nDeleted records: ${result.deletedCount}`);


    const retainedAdvisory = await Advisory.findById(keepAdvisoryId);

    if (!retainedAdvisory) {
      throw new Error("Retained advisory verification failed.");
    }

    console.log("Latest advisory successfully preserved.");

    const remainingCount = await Advisory.countDocuments({
      farmer: farmerId,
      recommendation: recommendationId,
    });

    console.log("Remaining advisories:", remainingCount);
  } catch (error) {
    console.error("\nCleanup failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

cleanupDuplicates();
