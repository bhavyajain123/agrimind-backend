import mongoose from "mongoose";
const userSchema= new mongoose.Schema(
    {
        name:{type:String, required:[true,"name is req"],trim:true, minLength:[2,"name must conation atleast 2 chars"], maxlength:[50,"name cant exeed 50 chars"],},
email: {
  type: String,
  required: [true, "email is required"],
  unique: true,
  lowercase: true,
  trim: true,
  match: [
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    "Please enter a valid email address",
  ],
},
firebaseUid: {
  type: String,
  unique: true,
  sparse: true,
  trim: true,
},
      password: {
  type: String,
  required: false,
  minlength: [8, "password must contain at least 8 characters"],
  select: false,
},
        phone:{type:String, trim:true, default:null,},
        role:{type:String, enum:["farmer","expert","admin"], default:"farmer",},
        profileImage:{type:String, default:null,},
        isActive:{type:Boolean, default:true,},

        isEmailVerified:{type:Boolean, default:false,},
        lastLogin:{type:Date, default:null,},
    },
    {timestamps:true,}
);
const User= mongoose.model("User", userSchema);
export default User;
