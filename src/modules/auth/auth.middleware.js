
import { firebaseAuth } from "../../config/firebase-admin.js";
import ApiError from "../../utils/ApiError.js";
import User from "./auth.model.js";

const getFirebaseUser = async (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication token is required");
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    throw new ApiError(401, "Invalid authentication token");
  }

  try {
    return await firebaseAuth.verifyIdToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired Firebase token");
  }
};

export const verifyFirebaseToken = async (req, res, next) => {
  try {
    req.firebaseUser = await getFirebaseUser(req);
    next();
  } catch (error) {
    next(error);
  }
};

export const authenticateUser = async (req, res, next) => {
  try {
    const firebaseUser = await getFirebaseUser(req);

    const user = await User.findOne({
      firebaseUid: firebaseUser.uid,
    });

    if (!user) {
      throw new ApiError(
        401,
        "User account is not linked with Firebase"
      );
    }

    if (!user.isActive) {
      throw new ApiError(403, "Your account is inactive");
    }

    req.user = {
      id: user._id.toString(),
      firebaseUid: firebaseUser.uid,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Please authenticate first"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, "You are not authorized to access this resource")
      );
    }

    next();
  };
};
