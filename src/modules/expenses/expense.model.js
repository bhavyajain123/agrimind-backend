
import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true,},

    crop: {type: mongoose.Schema.Types.ObjectId,ref: "Crop", default: null,},
    farm: {type: mongoose.Schema.Types.ObjectId,ref: "Farm", default: null,},

    category: {
      type: String,
      enum: [
        "seeds",
        "fertilizer",
        "pesticide",
        "labour",
        "irrigation",
        "equipment",
        "transportation",
        "maintenance",
        "other",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    amount: { type: Number,required: true,min: 0.01,},

    expenseDate: {type: Date,required: true,default: Date.now,},

    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "card", "other"],
      default: "cash",
    },

    receipt: {
      originalName: {
        type: String,
        default: "",
      },
      mimeType: {
        type: String,
        default: "",
      },
      size: {
        type: Number,
        default: 0,
      },
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({farmer: 1, expenseDate: -1});
expenseSchema.index({farmer: 1, category: 1});
expenseSchema.index({crop: 1, expenseDate: -1});
expenseSchema.index({farm: 1, expenseDate: -1});

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;
