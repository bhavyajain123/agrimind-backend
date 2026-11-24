
import mongoose from "mongoose";
const categoryBudgetSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["seeds","fertilizer","pesticide","irrigation","labour","equipment","transportation","other",],
      required: true,
    },

    allocatedAmount: {type: Number,required: true,min: 0,},
  },
  {
    _id: false,
  }
);

const budgetSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer", required: true,index: true, },

    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crop",
      required: true,
    },

    totalBudget: {type: Number, required: true,min: 1,},

    categoryBudgets: {
      type: [categoryBudgetSchema],
      default: [],
    },

    startDate: {type: Date,required: true,},

    endDate: {type: Date, required: true,},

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

budgetSchema.index({farmer: 1,crop: 1,isActive: 1,});

const FarmBudget = mongoose.model("FarmBudget", budgetSchema);

export default FarmBudget;
