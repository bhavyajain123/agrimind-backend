
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";

import {createCropSchema,updateCropSchema,cropIdSchema,farmIdSchema,} from "./crop.validation.js";
import {createCrop, getAllCrops, getCropById,updateCrop,deleteCrop,} from "./crop.service.js";

const validateInput = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ApiError(400, "Invalid crop data",
      result.error.issues.map((issue) => ({field: issue.path.join("."),message: issue.message,}))
    );
  }

  return result.data;
};


export const createCropController = asyncHandler(
  async (req, res) => {
    const farmId = validateInput(farmIdSchema, req.params.farmId);
    const cropData = validateInput(
      createCropSchema,
      req.body
    );

    const crop = await createCrop(req.user.id,farmId,cropData);
    return res.status(201).json(
      new ApiResponse(201, crop, "Crop created successfully")
    );
  }
);

export const getAllCropsController = asyncHandler(
  async (req, res) => {
    const farmId = validateInput(farmIdSchema, req.params.farmId);
    const crops = await getAllCrops( req.user.id, farmId);

    return res.status(200).json(
      new ApiResponse(200, crops,"Crops fetched successfully" )
    );
  }
);

export const getCropByIdController = asyncHandler(
  async (req, res) => {
    const farmId = validateInput(farmIdSchema, req.params.farmId);
    const cropId = validateInput(cropIdSchema, req.params.cropId);

    const crop = await getCropById(req.user.id,farmId,cropId);

    return res.status(200).json(
      new ApiResponse(200,crop,"Crop details fetched successfully")
    );
  }
);

export const updateCropController = asyncHandler(
  async (req, res) => {
    const farmId = validateInput(farmIdSchema, req.params.farmId);
    const cropId = validateInput(cropIdSchema, req.params.cropId);
    const cropData = validateInput(updateCropSchema,req.body);

    if (Object.keys(cropData).length === 0) {
      throw new ApiError(400,"At least one field is required for update");
    }

    const crop = await updateCrop(req.user.id,farmId,cropId,cropData);
    return res.status(200).json(
      new ApiResponse( 200, crop,"Crop updated successfully")
    );
  }
);

export const deleteCropController = asyncHandler(
  async (req, res) => {
    const farmId = validateInput(farmIdSchema, req.params.farmId);
    const cropId = validateInput(cropIdSchema, req.params.cropId);

    const crop = await deleteCrop(req.user.id,farmId,cropId);

    return res.status(200).json(
      new ApiResponse(200,crop, "Crop deleted successfully")
    );
  }
);
