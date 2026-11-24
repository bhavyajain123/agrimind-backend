import mongoose from "mongoose";
const activitySchema= new mongoose.Schema(
    {
        crop:{type:mongoose.Schema.Types.ObjectId, ref:"Crop",required:true, index:true,},
        activityType:{type:String, enum:["fertilizer","irrigation","pesticide","weeding", "other",], required:true,},
        title:{type:String, required:true, trim:true, minlength:2, maxlength:100,},
           productName: {type: String,trim: true,maxlength: 100,},
            activityDate: {type: Date,required: true,},
              quantity: {
      value: {type: Number, min: 0.001,},
      unit: {
        type: String,
        enum: ["kg","g","litre","ml","bag","hour","minute","mm",],
      },
    },
    cost: {type: Number,min: 0,default: 0,},
  notes: {type: String, trim: true,maxlength: 500,default: "",},
isActive: {type: Boolean,default: true,},
},{timestamps:true,}
);

activitySchema.index({crop: 1,isActive: 1, activityDate: -1,});

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
