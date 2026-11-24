
import bcrypt from "bcryptjs";
import User from "../auth/auth.model.js";
import ApiError from "../../utils/ApiError.js";


export const createExpert = async (expertData) => {
  const { name,email,password,phone} = expertData;
  const existingUser = await User.findOne({ email });

  if (existingUser) {throw new ApiError(409, "Email is already registered");}
  const hashedPassword = await bcrypt.hash(password, 12);
  const expert = await User.create({name,email,password: hashedPassword,phone,role: "expert",});

  return {
    id:expert._id,
    name:expert.name,
    email: expert.email,
    phone:expert.phone,
    role:expert.role,
    isActive:expert.isActive,
    isEmailVerified: expert.isEmailVerified,
  };
};

export const getAllUsers = async ({ page = 1,limit = 10,role,isActive,search,} = {}) => {
  const filter = {};

  if (role){
    filter.role =role;
  }

  if (typeof isActive==="boolean") {filter.isActive = isActive;}

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {totalUsers,currentPage: page,totalPages: Math.ceil(totalUsers / limit),pageSize: limit,},
  };
};


export const getUserById = async (userId) => {
  const user = await User.findById(userId)
    .select("-password")
    .lean();

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

export const updateUserStatus = async (
  userId,
  isActive,
  currentAdminId
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }


  if (
    user._id.toString() === currentAdminId &&
    !isActive
  ) {
    throw new ApiError(
      400,
      "You cannot deactivate your own account"
    );
  }


  if (user.role === "admin" && user.isActive && !isActive) {
    const activeAdminCount = await User.countDocuments({
      role: "admin",
      isActive: true,
    });

    if (activeAdminCount <= 1) {
      throw new ApiError(
        400,
        "Cannot deactivate the last active admin"
      );
    }
  }

  user.isActive = isActive;
  await user.save();

  return {id: user._id,name: user.name, email: user.email, role: user.role,isActive: user.isActive,};
};


export const updateUserRole = async (userId,role,currentAdminId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }


  if (user._id.toString() === currentAdminId) {
    throw new ApiError(400,"You cannot change your own role");
  }

  if (user.role === "admin" &&user.isActive && role !== "admin"
  ) {
    const activeAdminCount = await User.countDocuments({
      role: "admin",
      isActive: true,
    });

    if (activeAdminCount <= 1) {
      throw new ApiError(400,"Cannot change the role of the last active admin");
    }
  }

  user.role = role;
  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};


export const getDashboardStats = async () => {
  const [totalUsers, totalFarmers, totalExperts, totalAdmins, activeUsers,inactiveUsers,] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "farmer" }),
    User.countDocuments({ role: "expert" }),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
  ]);

  return {totalUsers,totalFarmers,totalExperts, totalAdmins,activeUsers,inactiveUsers,};
};
