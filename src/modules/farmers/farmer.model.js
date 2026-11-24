
import mongoose from "mongoose";

const farmerSchema = new mongoose.Schema(
  {
    user: {type: mongoose.Schema.Types.ObjectId,ref: "User",required: true,unique: true, },

    address: {
      village: {type: String, trim: true,maxlength: 100,},
      district: {type: String,trim: true,maxlength: 100,},

      state: {type: String,trim: true,maxlength: 100,},
      pincode: {type: String,trim: true, match: [/^[1-9][0-9]{5}$/, "Invalid Indian pincode"],},
    },

    farmingExperienceYears: {type: Number,min: 0,max: 80,default: 0,},

    primaryCrops: [{type: String,trim: true,maxlength: 50,},],

    bio: {type: String,trim: true, maxlength: 500, default: "", },
  },
  {
    timestamps: true,
  }
);

const Farmer = mongoose.model("Farmer", farmerSchema);

export default Farmer;
