
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";

import {createFarmSchema,updateFarmSchema, farmIdSchema,} from "./farm.validation.js";

import {createFarm, getAllFarms,getFarmById,updateFarm,deleteFarm,} from "./farm.service.js";

const validateInput = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ApiError(400,"Invalid farm data",result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  return result.data;
};

export const createFarmController = asyncHandler(async (req, res) => {
  const farmData = validateInput(createFarmSchema, req.body);
  const farm = await createFarm(req.user.id, farmData);

  return res.status(201).json(
    new ApiResponse(201, farm, "Farm created successfully")
  );
});

export const getAllFarmsController = asyncHandler(async (req, res) => {
  const farms = await getAllFarms(req.user.id);

  return res.status(200).json(
    new ApiResponse(200, farms, "Farms fetched successfully")
  );
});

export const getFarmByIdController = asyncHandler(async (req, res) => {
  const farmId = validateInput(farmIdSchema, req.params.id);

  const farm = await getFarmById(req.user.id, farmId);

  return res.status(200).json(
    new ApiResponse(200, farm, "Farm details fetched successfully")
  );
});

export const updateFarmController = asyncHandler(async (req, res) => {
  const farmId = validateInput(farmIdSchema, req.params.id);
  const farmData = validateInput(updateFarmSchema, req.body);

  if (Object.keys(farmData).length === 0) {
    throw new ApiError(400, "At least one field is required");
  }
  const farm = await updateFarm(req.user.id, farmId, farmData);

  return res.status(200).json(
    new ApiResponse(200, farm, "Farm updated successfully")
  );
});

export const deleteFarmController = asyncHandler(async (req, res) => {
  const farmId = validateInput(farmIdSchema, req.params.id);

  const farm = await deleteFarm(req.user.id, farmId);

  return res.status(200).json(
    new ApiResponse(200, farm, "Farm deleted successfully")
  );
});
