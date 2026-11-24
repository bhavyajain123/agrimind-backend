import mongoose from "mongoose";
const supplierSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true,},
    supplierName: {type: String,required: true,trim: true, maxlength: 100,},

    companyName: {type: String,trim: true, maxlength: 150,default: "",},
    phone: {type: String,required: true,trim: true,},
    email: {type: String,trim: true,lowercase: true,default: "",},

    address: {
      village: {type: String,trim: true, default: "",},
      district: {type: String,trim: true,default: "",},
      state: {type: String,trim: true, default: "",},
      pincode: {
        type: String,
        trim: true,
        default: "",
      },
    },

    suppliedCategories: {
      type: [
        {
          type: String,
          enum: ["seed","fertilizer", "pesticide", "equipment","tool","other",],
        },
      ],
      default: [],
    },

    notes: {type: String,trim: true, maxlength: 500,default: "",},

    isActive: {type: Boolean,default: true,},
  },
  {
    timestamps: true,
  }
);

supplierSchema.index({ farmer: 1, supplierName: 1 });
supplierSchema.index({ farmer: 1, phone: 1 });

const Supplier = mongoose.model("Supplier", supplierSchema);

export default Supplier;
