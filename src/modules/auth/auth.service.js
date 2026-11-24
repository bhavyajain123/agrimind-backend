
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "./auth.model.js";
import Farmer from "../farmers/farmer.model.js";
import env from "../../config/environment.js";
import ApiError from "../../utils/ApiError.js";

const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

export const registerUser = async (userData) => {
  const { name, email, password, phone } = userData;

  const hashedPassword = await bcrypt.hash(password, 12);

  const session = await mongoose.startSession();

  let safeUser;

  try {
    await session.withTransaction(async () => {
      const existingUser = await User.findOne({ email }).session(session);

      if (existingUser) {
        throw new ApiError(409, "Email is already registered");
      }

      const [user] = await User.create(
        [
          {
            name,
            email,
            password: hashedPassword,
            phone,
          },
        ],
        { session }
      );


      await Farmer.create(
        [
          {
            user: user._id,
          },
        ],
        { session }
      );

      safeUser = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
      };
    });

    const accessToken = generateAccessToken(safeUser.id.toString());

    return {
      user: safeUser,
      accessToken,
    };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Email is already registered");
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account is inactive");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  user.lastLogin = new Date();
  await user.save();

  const accessToken = generateAccessToken(user._id.toString());

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
  };

  return {
    user: safeUser,
    accessToken,
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account is inactive");
  }

  return user;
};

export const updateUserProfile = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};


export const syncFirebaseAccount = async (firebaseUser, syncData = {}) => {
  if (!firebaseUser?.uid || !firebaseUser?.email) {
    throw new ApiError(401, "Invalid Firebase account");
  }

  if (!firebaseUser.email_verified) {
    throw new ApiError(403, "Please verify your Firebase email first");
  }

  const email = firebaseUser.email.toLowerCase().trim();
  const existingPassword = syncData.existingPassword;

  const linkedUser = await User.findOne({
    firebaseUid: firebaseUser.uid,
  });

  if (linkedUser) {
    if (!linkedUser.isActive) {
      throw new ApiError(403, "Your account is inactive");
    }

    linkedUser.isEmailVerified = true;
    linkedUser.lastLogin = new Date();
    await linkedUser.save();

    return {
      user: {
        id: linkedUser._id,
        name: linkedUser.name,
        email: linkedUser.email,
        phone: linkedUser.phone,
        role: linkedUser.role,
        isActive: linkedUser.isActive,
        isEmailVerified: linkedUser.isEmailVerified,
        lastLogin: linkedUser.lastLogin,
      },
    };
  }

  const existingUser = await User.findOne({ email }).select("+password");

  if (existingUser) {
    if (!existingUser.isActive) {
      throw new ApiError(403, "Your account is inactive");
    }

    if (existingUser.firebaseUid) {
      throw new ApiError(409, "Account is linked to another Firebase user");
    }

    if (!existingUser.password || !existingPassword) {
      throw new ApiError(401, "Existing account password is required");
    }

    const validPassword = await bcrypt.compare(
      existingPassword,
      existingUser.password
    );

    if (!validPassword) {
      throw new ApiError(401, "Existing account password is incorrect");
    }

    existingUser.firebaseUid = firebaseUser.uid;
    existingUser.isEmailVerified = true;
    existingUser.lastLogin = new Date();

    await existingUser.save();

    return {
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        phone: existingUser.phone,
        role: existingUser.role,
        isActive: existingUser.isActive,
        isEmailVerified: existingUser.isEmailVerified,
        lastLogin: existingUser.lastLogin,
      },
    };
  }

  // No existing account: create a new Farmer account.
  const name = syncData.name || firebaseUser.name;

  if (!name || name.trim().length < 2) {
    throw new ApiError(400, "Name is required to create your account");
  }

  const session = await mongoose.startSession();
  let safeUser;

  try {
    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name: name.trim(),
            email,
            firebaseUid: firebaseUser.uid,
            phone: syncData.phone || null,
            role: "farmer",
            isEmailVerified: true,
          },
        ],
        { session }
      );

      await Farmer.create(
        [{ user: user._id }],
        { session }
      );

      safeUser = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
        lastLogin: user.lastLogin,
      };
    });

    return { user: safeUser };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "This account is already registered or linked");
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
