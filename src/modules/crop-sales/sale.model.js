
import mongoose from "mongoose";
const saleSchema = new mongoose.Schema(
  {
    farmer: { type: mongoose.Schema.Types.ObjectId,ref: "Farmer", required: true,},
    crop: {type: mongoose.Schema.Types.ObjectId,ref: "Crop",required: true,},
    buyerName: {type: String,trim: true,required: true,maxlength: 100,},
    quantity: {type: Number,required: true,min: 0.01,
    },

    unit: {type: String,enum: ["kg", "quintal", "ton", "bag"],required: true,
    },

    pricePerUnit: {type: Number,required: true,min: 0,},
    totalAmount: {type: Number,required: true,min: 0,},

    saleDate: {type: Date,required: true, default: Date.now,},
    notes: {type: String,trim: true,maxlength: 500, default: "",},
    isActive: {type: Boolean,default: true,},
  },{timestamps: true,}
);

saleSchema.index({ farmer: 1, crop: 1, saleDate: -1 });

const CropSale = mongoose.model("CropSale", saleSchema);
export default CropSale;
