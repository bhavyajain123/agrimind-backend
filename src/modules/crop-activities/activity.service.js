import mongoose from "mongoose";
import Activity from "./activity.model.js";
import Crop from "../crops/crop.model.js";
import Farm from "../farms/farm.model.js";
import Farmer from "../farmers/farmer.model.js";
import ApiError from "../../utils/ApiError.js";
import { createActivitySchema } from "./activity.validation.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({user: userId,}).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }
  return farmer._id;
};

const getOwnedCrop = async (userId, cropId) => {
  const farmerId = await getFarmerId(userId);
  const crop = await Crop.findOne({ _id: cropId, isActive: true,});

  if (!crop) {throw new ApiError(404, "Crop not found");}
  const farm = await Farm.findOne({ _id: crop.farm,farmer: farmerId,isActive: true, });
  if (!farm) {throw new ApiError(404, "Crop not found");}

  return crop;
};

export const createActivity = async (userId,cropId,activityData) => {
  const crop = await getOwnedCrop(userId, cropId);

  const activity = await Activity.create({
    ...activityData,
    crop: crop._id,
  });

  return activity;
};

export const getAllActivities = async (userId,cropId) => {
  const crop = await getOwnedCrop(userId, cropId);

  const activities = await Activity.find({
    crop: crop._id,
    isActive: true,
  }).sort({activityDate: -1, createdAt: -1,});

  return activities;
};

export const getActivityById = async (userId, cropId,activityId) => {
  const crop = await getOwnedCrop(userId, cropId);

  const activity = await Activity.findOne({_id: activityId, crop: crop._id,isActive: true,});

  if (!activity) {
    throw new ApiError(404, "Activity not found");
  }

  return activity;
};

export const updateActivity = async (userId,cropId,activityId,activityData) => {
  const crop = await getOwnedCrop(userId, cropId);

  const existingActivity = await Activity.findOne({
    _id: activityId,
    crop: crop._id,
    isActive: true,
  });

  if (!existingActivity) {
    throw new ApiError(404, "Activity not found");
  }


  const mergedData = {activityType:
     activityData.activityType ?? existingActivity.activityType,

    title:
      activityData.title ?? existingActivity.title,

    productName:
      activityData.productName !== undefined
        ? activityData.productName
        : existingActivity.productName,

    activityDate:
      activityData.activityDate ?? existingActivity.activityDate,

    quantity:
      activityData.quantity !== undefined
        ? activityData.quantity
        : existingActivity.quantity?.toObject?.() ??
          existingActivity.quantity,

    cost:
      activityData.cost ?? existingActivity.cost,

    notes:
      activityData.notes !== undefined
        ? activityData.notes
        : existingActivity.notes,
  };

  const validation = createActivitySchema.safeParse(mergedData);

  if (!validation.success) {
    throw new ApiError(400, "Invalid activity update", validation.error.issues.map((issue) => ({
 field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  const activity = await Activity.findOneAndUpdate(
    {_id: activityId, crop: crop._id,isActive: true, },
    {
      $set: activityData,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!activity) {
    throw new ApiError(404, "Activity not found");
  }

  return activity;
};

export const deleteActivity = async (userId, cropId, activityId) => {
  const crop = await getOwnedCrop(userId, cropId);

  const activity = await Activity.findOneAndUpdate(
    {
      _id: activityId,
      crop: crop._id,
      isActive: true,
    },
    {
      $set: {
        isActive: false,
      },
    },
    {
      new: true,
    }
  );

  if (!activity) {
    throw new ApiError(404, "Activity not found");
  }

  return activity;
};

export const getActivityExpenseSummary = async (userId, cropId) => {
  await getOwnedCrop(userId, cropId);

  const expenseData = await Activity.aggregate([
    {
      $match: {
        crop: new mongoose.Types.ObjectId(cropId),
        isActive: true,
      },
    },
    {
      $group: {_id: "$activityType",totalExpense: { $sum: "$cost" }, activityCount: { $sum: 1 },
      },
    },
  ]);

  const activityTypes = ["fertilizer","irrigation", "pesticide", "weeding","other",];

  const byActivityType = Object.fromEntries(
    activityTypes.map((type) => [
      type,
      {totalExpense: 0, activityCount: 0, },
    ])
  );

  let totalExpense = 0;
  let totalActivities = 0;

  for (const item of expenseData) {
    byActivityType[item._id] = {
      totalExpense: item.totalExpense,
      activityCount: item.activityCount,
    };

    totalExpense += item.totalExpense;
    totalActivities += item.activityCount;
  }

  return {cropId,totalExpense,totalActivities,byActivityType,};
};
