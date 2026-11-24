import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
  syncFirebaseAccount,
} from "./auth.service.js";
import { firebaseSyncSchema } from "./auth.validation.js";

import { verifyFirebaseToken } from "./auth.middleware.js";
import { registerSchema,loginSchema,updateProfileSchema, } from "./auth.validation.js";
import ApiResponse  from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

export const register= async(req, res)=>{
    const validation= registerSchema.safeParse(req.body);
    if(!validation.success){
        throw new ApiError(400,"invalid registration details", validation.error.issues.map((issue)=>issue.message));
    }
    const result= await registerUser(validation.data);
    return res.status(201).json(
        new ApiResponse(201, result,"account registered successfully")
    );
};

export const login= async(req, res)=>{
    const validation= loginSchema.safeParse(req.body);
    if(!validation.success){
        throw new ApiError(400, "invalid login details", validation.error.issues.map((issue)=>issue.message));
    }
    const {email, password}= validation.data;
    const result= await loginUser(email, password);
    return res.status(200).json(
        new ApiResponse(200, result, "login successfully")
    );
};
export const getProfile = async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profileImage: user.profileImage,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      safeUser,
      "Profile fetched successfully"
    )
  );
};


export const updateProfile = async (req, res) => {
  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    throw new ApiError(
      400,
      "Invalid profile details",
      validation.error.issues.map((issue) => issue.message)
    );
  }

  const user = await updateUserProfile(
    req.user.id,
    validation.data
  );

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profileImage: user.profileImage,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      safeUser,
      "Profile updated successfully"
    )
  );
};
export const syncFirebaseUser = async (req, res) => {
  const validation = firebaseSyncSchema.safeParse(req.body);

  if (!validation.success) {
    throw new ApiError(
      400,
      "Invalid Firebase sync details",
      validation.error.issues.map((issue) => issue.message)
    );
  }

  const result = await syncFirebaseAccount(
    req.firebaseUser,
    validation.data
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      result,
      "Firebase account synchronized successfully"
    )
  );
};
