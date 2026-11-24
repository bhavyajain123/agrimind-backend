import mongoose from "mongoose";
const cropSchema= new mongoose.Schema({
    farm:{type:mongoose.Schema.Types.ObjectId, ref:"Farm", required:true, index:true,},
    cropName:{type:String, required:true, trim:true, minlength:2, maxlength:100,},
    variety:{type:String, trim:true, maxlength:100,},
    season:{type:String, enum:["kharif","rabi","zaid","perennial"], required:true,},
    sowingDate:{type:Date, required:true,},
    expectedHarvestDate:{type:Date, required:true,},
    actualHarvestDate:{type:Date, default:null,},

       cultivatedArea: {
      value: {type: Number,required: true, min: 0.01,},
      unit: {type: String,enum: ["acre", "hectare"], required: true,default: "acre", },
    },

    status:{type:String, enum:["planned","sown","growing","harvested","failed"],default:"planned",},

    notes:{type:String, trim:true, maxlength:500, default:"",},
    isActive:{type:Boolean, default:true,},



},{timestamps:true,}
);
cropSchema.index({ farm: 1, isActive: 1, createdAt: -1 });
const Crop = mongoose.model("Crop", cropSchema);
export default Crop;
