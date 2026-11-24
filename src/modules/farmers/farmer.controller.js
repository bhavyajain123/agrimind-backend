import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { farmerProfileSchema, updateFarmerProfileSchema, } from "./farmer.validation.js";
import { createFarmerProfile, getFarmerProfile, updateFarmerProfile } from "./farmer.service.js";

const validateProfile=(schema, data)=>{
    const result= schema.safeParse(data);
    if(!result.success){throw new ApiError(400,"invalid farmer profile data", result.error.issues.map((issue)=>({ field:issue.path.join("."),message:issue.message,})));}
    return result.data;
};

export const createProfile= asyncHandler(async(req,res)=>{
    const profileData= validateProfile(farmerProfileSchema, req.body);

    const farmer= await createFarmerProfile(
        req.user.id, profileData
    );
    return res.status(201).json(new ApiResponse(201, farmer,"farmer profile created successfully"));
});

export const getProfile= asyncHandler(async(req,res)=>{
    const farmer= await getFarmerProfile(req.user.id);

    return res.status(200).json(new ApiResponse(200, farmer, "farmer profile fetched successfully"));
});

export const updateProfile= asyncHandler(async(req,res)=>{
    const profileData= validateProfile(updateFarmerProfileSchema, req.body);

    if (Object.keys(profileData).length === 0) {
        throw new ApiError(400, "Atleast one field is req");
    }
    const farmer= await updateFarmerProfile(req.user.id, profileData);

    return res.status(200).json(new ApiResponse(200, farmer,"farmer profile updated successfully"));
});
