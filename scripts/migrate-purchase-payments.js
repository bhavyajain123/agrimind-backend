
import mongoose from "mongoose";
import dotenv from "dotenv";
import Purchase from "../src/modules/purchases/purchase.model.js";
dotenv.config();

const migratePurchasePayments = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    const purchases = await Purchase.find({
      $or: [{ amountPaid: { $exists: false } },
        { balanceAmount: { $exists: false } },
      ],
    });

    let migratedCount = 0;
    for (const purchase of purchases) {
      let amountPaid = 0;

      if (purchase.paymentStatus === "paid") {
        amountPaid = purchase.totalAmount;
      } else if (purchase.paymentStatus === "partial") {

        console.log(
          `Skipping partial purchase: ${purchase._id}`
        );
        continue;
      }
      const balanceAmount = purchase.totalAmount - amountPaid;
      await Purchase.updateOne(
        { _id: purchase._id },
        { $set: {
            amountPaid,
            balanceAmount,
          },
        }
      );

      migratedCount++;
    }

    console.log(
      `Migration completed. Updated ${migratedCount} purchases.`
    );
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};
migratePurchasePayments();
