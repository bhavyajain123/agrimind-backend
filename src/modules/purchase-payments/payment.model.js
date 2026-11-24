
import mongoose from "mongoose";
const paymentSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true,},
    purchase: {type: mongoose.Schema.Types.ObjectId,ref: "Purchase",required: true,},

    amount: {type: Number,required: true,min: 0.01,},

    paymentMethod: {type: String, enum: ["cash", "upi", "bank_transfer", "card", "other"],required: true, },

    paymentDate: {type: Date,required: true, default: Date.now,},

    referenceNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ farmer: 1, purchase: 1, paymentDate: -1 });

const PurchasePayment = mongoose.model("PurchasePayment",paymentSchema);
export default PurchasePayment;
