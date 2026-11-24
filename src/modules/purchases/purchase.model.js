
import mongoose from "mongoose";

const purchaseItemSchema = new mongoose.Schema(
  {
    inventory: {type: mongoose.Schema.Types.ObjectId,ref: "Inventory",required: true,},
    itemName: {type: String,required: true,trim: true,},

    quantity: {
      value: { type: Number, required: true, min: 0.01,
      },
      unit: {type: String,required: true,
        enum: ["kg","g","litre","ml","bag","packet","piece","ton",],
      },
    },

    unitPrice: { type: Number,required: true,min: 0,},

    totalAmount: {type: Number,required: true,min: 0,},
  },
  {_id: false}
);

const purchaseSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
      index: true,
    },

    supplier: {type: mongoose.Schema.Types.ObjectId,ref: "Supplier", required: true,
    },

    invoiceNumber: {type: String,trim: true,maxlength: 50,default: "",
    },

    items: {
      type: [purchaseItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "Purchase must contain at least one item",
      },
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    amountPaid: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    balanceAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },


    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "card", "other"],
      default: "cash",
    },

    purchaseDate: {
      type: Date,
      required: true,
      default: Date.now,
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

purchaseSchema.index({ farmer: 1, purchaseDate: -1 });
purchaseSchema.index({ farmer: 1, supplier: 1 });

const Purchase = mongoose.model("Purchase", purchaseSchema);

export default Purchase;
