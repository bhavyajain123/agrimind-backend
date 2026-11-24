
import {createExpert,getAllUsers,getUserById,updateUserStatus,updateUserRole,getDashboardStats,} from "./admin.service.js";
import {createExpertSchema,userIdSchema,updateUserStatusSchema,updateUserRoleSchema,listUsersQuerySchema,} from "./admin.validation.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";

const validateInput = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => issue.message
    );
    throw new ApiError(400, "Validation failed", errors);
  }

  return result.data;
};


export const createExpertAccount = async (req, res) => {
  const expertData = validateInput(createExpertSchema,req.body);

  const expert = await createExpert(expertData);
  return res.status(201).json(
    new ApiResponse(201,expert,"Expert account created successfully")
  );
};
export const listUsers = async (req, res) => {
  const filters = validateInput(
    listUsersQuerySchema,
    req.query
  );

  const result = await getAllUsers(filters);

  return res.status(200).json(
    new ApiResponse(200,result,"Users fetched successfully")
  );
};

export const getUserDetails = async (req, res) => {
  const userId = validateInput(userIdSchema, req.params.id);

  const user = await getUserById(userId);

  return res.status(200).json(
    new ApiResponse(200,user,"User details fetched successfully")
  );
};

export const changeUserStatus = async (req, res) => {
  const userId = validateInput(userIdSchema,req.params.id );

  const { isActive } = validateInput(
    updateUserStatusSchema,
    req.body
  );

  const user =await updateUserStatus(userId,isActive,req.user.id);

  return res.status(200).json(
    new ApiResponse(200, user,"User status updated successfully")
  );
};

export const changeUserRole = async (req, res) => {
  const userId = validateInput(userIdSchema,req.params.id);

  const { role } = validateInput(
    updateUserRoleSchema,
    req.body
  );

  const user = await updateUserRole(
    userId,
    role,
    req.user.id
  );

  return res.status(200).json(
    new ApiResponse(200,user,"User role updated successfully")
  );
};

export const getAdminStats = async (req, res) => {
  const stats = await getDashboardStats();

  return res.status(200).json(
    new ApiResponse(200,stats,"Dashboard statistics fetched successfully")
  );
};
