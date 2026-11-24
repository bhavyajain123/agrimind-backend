
import mongoose from "mongoose";
const inventorySchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true, },
    itemName: { type: String,required: true,trim: true,minlength: 2,maxlength: 100,},
    category: {type: String,enum: ["seed","fertilizer","pesticide","equipment","tool","other",],required: true, },

    brand: {type: String,  trim: true,maxlength: 100,default: null, },
    unit: {type: String,enum: ["kg", "g","litre","ml","bag","packet","piece","ton",],required: true,},
    currentStock: {type: Number,required: true, min: 0,default: 0,},
    minimumStock: {type: Number,required: true,min: 0,default: 0,},

    unitPurchasePrice: {type: Number,min: 0,default: 0,},
    supplierName: {type: String,trim: true,maxlength: 100,default: null,},

    purchaseDate: {type: Date, default: null,},
    expiryDate: { type: Date, default: null,
    },

    notes: {type: String,trim: true, maxlength: 500, default: "",},

    isActive: {type: Boolean,default: true, },
  },
  {
    timestamps: true,
  }
);


inventorySchema.index({farmer: 1,isActive: 1,category: 1,});
inventorySchema.index({farmer: 1,isActive: 1,currentStock: 1,});
const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;
