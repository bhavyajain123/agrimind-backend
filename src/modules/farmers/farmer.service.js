import Farmer from "./farmer.model.js";
import ApiError from "../../utils/ApiError.js";

export const createFarmerProfile = async (
  userId,
  profileData = {},
  session = null
) => {
  const existingProfile = await Farmer.findOne({ user: userId }).session(
    session
  );

  if (existingProfile) {
    throw new ApiError(409, "farmer profile already exists");
  }

  const [farmer] = await Farmer.create(
    [
      {
        user: userId,
        ...profileData,
      },
    ],
    session ? { session } : {}
  );

  return farmer;
};

export const getFarmerProfile= async(userId)=>{
    const farmer= await Farmer.findOne({user:userId})
    .populate("user","name email phone role");

    if(!farmer){ throw new ApiError(404,"farmer profile not found");}
    return farmer;
};

export const updateFarmerProfile= async(userId, profileData)=>{
    const farmer= await Farmer.findOneAndUpdate({user:userId},{$set:profileData},
        {new:true, runValidators:true,}
    ).populate("user","name email phone role");
    if(!farmer){
        throw new ApiError(404, "farmer profile not found");
    }
    return farmer;
};
