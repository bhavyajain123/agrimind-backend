
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {createActivitySchema,updateActivitySchema,activityIdSchema,cropIdSchema,} from "./activity.validation.js";
import {createActivity,getAllActivities,getActivityById,updateActivity,deleteActivity, getActivityExpenseSummary,} from "./activity.service.js";


const validateInput = (schema, data) => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError(400,"Invalid activity data",
 result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  return result.data;
};

export const createActivityController = asyncHandler(
  async (req, res) => {const cropId = validateInput(cropIdSchema,req.params.cropId);
    const activityData = validateInput(createActivitySchema,req.body);
    const activity = await createActivity(req.user.id,cropId,activityData);
    return res.status(201).json(
      new ApiResponse(201,activity,"Activity created successfully" )
    );
  }
);

export const getAllActivitiesController = asyncHandler(
  async (req, res) => {
    const cropId = validateInput(cropIdSchema,req.params.cropId);

    const activities = await getAllActivities(req.user.id,cropId);

    return res.status(200).json(
      new ApiResponse(200, activities,"Activities fetched successfully")
    );
  }
);

export const getActivityByIdController = asyncHandler(
  async (req, res) => {
    const cropId = validateInput(cropIdSchema,req.params.cropId);

    const activityId = validateInput(activityIdSchema,req.params.activityId);

    const activity = await getActivityById(
      req.user.id,
      cropId,
      activityId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        activity,
        "Activity details fetched successfully"
      )
    );
  }
);

export const updateActivityController = asyncHandler(
  async (req, res) => {
    const cropId = validateInput(
      cropIdSchema,
      req.params.cropId
    );

    const activityId = validateInput(activityIdSchema,req.params.activityId);

    const activityData = validateInput(updateActivitySchema,req.body);

    if (Object.keys(activityData).length === 0) {
      throw new ApiError(400,"At least one field is required for update");
    }

    const activity = await updateActivity(
      req.user.id,
      cropId,
      activityId,
      activityData
    );

    return res.status(200).json(
      new ApiResponse(200,activity,"Activity updated successfully")
    );
  }
);

export const deleteActivityController = asyncHandler(
  async (req, res) => {
    const cropId = validateInput(cropIdSchema,req.params.cropId );

    const activityId = validateInput(
      activityIdSchema,
      req.params.activityId
    );

    const activity = await deleteActivity(
      req.user.id,
      cropId,
      activityId
    );

    return res.status(200).json(
      new ApiResponse(200,activity,"Activity deleted successfully")
    );
  }
);

export const getActivityExpenseSummaryController = asyncHandler(
  async (req, res) => {
    const { cropId } = req.params;

    validateInput(cropIdSchema, cropId);

    const summary = await getActivityExpenseSummary(
      req.user.id,
      cropId
    );

    return res.status(200).json(
      new ApiResponse(200, summary,"Activity expense summary fetched successfully")
    );
  }
);
