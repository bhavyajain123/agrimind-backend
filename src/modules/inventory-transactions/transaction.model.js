import mongoose from "mongoose";
const transactionSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true, index: true,},
    inventory: {type: mongoose.Schema.Types.ObjectId, ref: "Inventory",required: true,index: true, },
    transactionType: {type: String,enum: ["stock_in", "stock_out", "adjustment"],required: true,
    },

    quantity: {
      value: {type: Number, required: true,min: 0.001,},
      unit: {type: String,required: true,enum: ["kg", "g","litre", "ml","bag","packet","piece","ton",], },
    },

    previousStock: {type: Number,required: true, min: 0, },
    newStock: {type: Number,required: true,min: 0,},
    unitPrice: {type: Number,min: 0, default: 0,},
    totalAmount: {type: Number,min: 0,default: 0,},

    purpose: {type: String,trim: true, maxlength: 200, default: "",},
    crop: {type: mongoose.Schema.Types.ObjectId,ref: "Crop",default: null,},

    notes: {type: String, trim: true, maxlength: 500, default: "",
    },
    transactionDate: {type: Date,required: true,default: Date.now,},
  },
  {
    timestamps: true,
  }
);


transactionSchema.index({farmer: 1,createdAt: -1,});


transactionSchema.index({inventory: 1,createdAt: -1,});

const InventoryTransaction = mongoose.model("InventoryTransaction",transactionSchema);

export default InventoryTransaction;
