import mongoose from "mongoose";

const farmSchema = new mongoose.Schema(
  {
    farmer: {type: mongoose.Schema.Types.ObjectId,ref: "Farmer",required: true,index: true,},
farmName: {
  type: String,
  required: true,
  trim: true,
  minlength: 2,
  maxlength: 100,
},
    location: {
      village: { type: String, trim: true, maxlength: 100 },
      district: { type: String, trim: true, maxlength: 100 },
      state: { type: String, trim: true, maxlength: 100 },
      pincode: {
        type: String,
        trim: true,
        match: [/^[1-9][0-9]{5}$/, "Invalid Indian pincode"],
      },
      coordinates: {
        latitude: { type: Number, min: -90, max: 90 },
        longitude: { type: Number, min: -180, max: 180 },
      },
    },
    landArea:{
        value:{type:Number, required:true, min:0.01,},
        unit:{type:String,enum:["acre","hectare"], required:true, default:"acre",},
    },

    ownershipType:{type:String, enum:["owned","leased","shared"],default:"owned",},

    soilType:{type:String, enum:["alluvial","black","red","laterite","desert","mountain","clayey","sandy","loamy","other",], default:"other"},

    soilPH:{type:Number, min:0, max:14,},

    irrigationSource:{type:String, enum:["rainfed","borewell","canal","river","pond","drip","sprinkler","other",], default:"rainfed",},
    isActive:{type:Boolean, default:true},

},{timestamps:true,}
);

const Farm= mongoose.model("Farm", farmSchema);

export default Farm;
