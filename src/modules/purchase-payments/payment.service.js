
import mongoose from "mongoose";
import Farmer from "../farmers/farmer.model.js";
import Purchase from "../purchases/purchase.model.js";
import PurchasePayment from "./payment.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
const farmer = await Farmer.findOne({ user: userId });

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }
  return farmer._id;
};


export const createPurchasePayment = async (userId, data) => {
  const farmerId = await getFarmerId(userId);
  const session = await mongoose.startSession();

  try {
    let createdPayment;
    await session.withTransaction(async () => {


      const purchase = await Purchase.findOne({_id: data.purchaseId,farmer: farmerId, isActive: true,
      }).session(session);

      if (!purchase) {
        throw new ApiError(404, "Purchase not found");
      }


      if (purchase.balanceAmount <= 0) {
        throw new ApiError(400, "This purchase is already fully paid");
      }

      if (data.amount > purchase.balanceAmount) {
        throw new ApiError(
          400,
          `Payment exceeds outstanding balance of ${purchase.balanceAmount}`
        );
      }


        const amountPaid = purchase.amountPaid + data.amount;
      const balanceAmount = Math.max(
        0,
        purchase.totalAmount - amountPaid
      );

      let paymentStatus = "partial";

      if (balanceAmount === 0) {
        paymentStatus = "paid";
      }


      const updatedPurchase = await Purchase.findOneAndUpdate(
        {_id: purchase._id, farmer: farmerId,balanceAmount: purchase.balanceAmount,},
        {
          $set: {amountPaid, balanceAmount,paymentStatus,},
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!updatedPurchase) {
        throw new ApiError(
          409,
          "Purchase payment was modified. Please try again."
        );
      }


      const payment = new PurchasePayment({
        farmer: farmerId,
        purchase: purchase._id,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        paymentDate: data.paymentDate
          ? new Date(data.paymentDate)
          : new Date(),
        referenceNumber: data.referenceNumber || "",
        notes: data.notes || "",
      });

      await payment.save({ session });

      createdPayment = {payment,purchase: updatedPurchase,};
    });

    return createdPayment;

  } finally {
    await session.endSession();
  }
};


export const getPurchasePayments = async (userId, purchaseId) => {
  const farmerId = await getFarmerId(userId);

  const purchase = await Purchase.findOne({
    _id: purchaseId,
    farmer: farmerId,
    isActive: true,
  });

  if (!purchase) {
    throw new ApiError(404, "Purchase not found");
  }

  return PurchasePayment.find({
    farmer: farmerId,
    purchase: purchaseId,
  }).sort({ paymentDate: -1 });
};
