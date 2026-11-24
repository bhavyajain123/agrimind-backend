
import mongoose from "mongoose";
import dotenv from "dotenv";
import Purchase from "../src/modules/purchases/purchase.model.js";
import PurchasePayment from "../src/modules/purchase-payments/payment.model.js";

dotenv.config();

const backfillInitialPayment = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    const purchaseId = "6b01c5df57b463bc9f6b0cff";
    const purchase = await Purchase.findById(purchaseId);

    if (!purchase) {throw new Error("Purchase not found");}


    if (purchase.paymentStatus !== "paid") {
      throw new Error("Purchase is not fully paid");
    }


    const existingPayments = await PurchasePayment.find({
      purchase: purchase._id,
      farmer: purchase.farmer,
    });

    const recordedAmount = existingPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    const missingAmount = purchase.amountPaid - recordedAmount;

    if (missingAmount <= 0) {
      console.log("No missing payment record found.");
      return;
    }


    await PurchasePayment.create({
      farmer: purchase.farmer,
      purchase: purchase._id,
      amount: missingAmount,
      paymentMethod: purchase.paymentMethod,
      paymentDate: purchase.purchaseDate,
      referenceNumber: "INITIAL-ADVANCE-001",
      notes: "Historical initial advance payment backfilled",
    });

    console.log("Initial payment record created:", missingAmount);

    const updatedPayments = await PurchasePayment.find({
      purchase: purchase._id,
    });

    const totalRecorded = updatedPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    console.log("Purchase amount paid:", purchase.amountPaid);
    console.log("Payment history total:", totalRecorded);

    if (totalRecorded !== purchase.amountPaid) {
      throw new Error("Payment history does not match purchase amount paid");
    }

    console.log("Payment history reconciliation successful.");

  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

backfillInitialPayment();
