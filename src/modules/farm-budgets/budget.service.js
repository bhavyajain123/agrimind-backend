
import mongoose from "mongoose";

import FarmBudget from "./budget.model.js";
import Farmer from "../farmers/farmer.model.js";
import Crop from "../crops/crop.model.js";
import Farm from "../farms/farm.model.js";
import Activity from "../crop-activities/activity.model.js";

import ApiError from "../../utils/ApiError.js";
import {createBudgetSchema,updateBudgetSchema,} from "./budget.validation.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({user: userId,}).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};


const getOwnedCrop = async (farmerId, cropId) => {
  if (!mongoose.Types.ObjectId.isValid(cropId)) {
    throw new ApiError(400, "Invalid crop ID");
  }

  const crop = await Crop.findOne({
    _id: cropId,
    isActive: true,
  }).populate({path: "farm",select: "farmer isActive",});

  if (
    !crop ||
    !crop.farm ||
    !crop.farm.isActive ||
    crop.farm.farmer.toString() !== farmerId.toString()
  ) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};


const validateBudgetData = (schema, data, message) => {
  const validation = schema.safeParse(data);

  if (!validation.success) {
    throw new ApiError(400,message,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  return validation.data;
};



export const createBudget = async (userId, budgetData) => {
  const farmerId = await getFarmerId(userId);

  const validatedData = validateBudgetData(
    createBudgetSchema,
    budgetData,
    "Invalid budget data"
  );

  await getOwnedCrop(farmerId, validatedData.crop);

  const budget = await FarmBudget.create({
    ...validatedData,
    farmer: farmerId,
  });

  return budget;
};



export const getAllBudgets = async (userId) => {
  const farmerId = await getFarmerId(userId);

  const budgets = await FarmBudget.find({
    farmer: farmerId,
    isActive: true,
  })
    .populate("crop", "cropName variety season")
    .sort({ createdAt: -1 });

  return budgets;
};



export const getBudgetById = async (userId, budgetId) => {
  const farmerId = await getFarmerId(userId);

  if (!mongoose.Types.ObjectId.isValid(budgetId)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const budget = await FarmBudget.findOne({
    _id: budgetId,
    farmer: farmerId,
    isActive: true,
  }).populate("crop", "cropName variety season");

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  return budget;
};



export const updateBudget = async (
  userId,
  budgetId,
  budgetData
) => {
  const farmerId = await getFarmerId(userId);

  if (!mongoose.Types.ObjectId.isValid(budgetId)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const existingBudget = await FarmBudget.findOne({
    _id: budgetId,
    farmer: farmerId,
    isActive: true,
  });

  if (!existingBudget) {
    throw new ApiError(404, "Budget not found");
  }

  const mergedData = {
    totalBudget:
      budgetData.totalBudget ?? existingBudget.totalBudget,

    categoryBudgets:
      budgetData.categoryBudgets ?? existingBudget.categoryBudgets,

    startDate:
      budgetData.startDate ?? existingBudget.startDate,

    endDate:
      budgetData.endDate ?? existingBudget.endDate,

    notes:
      budgetData.notes ?? existingBudget.notes,
  };

  const validatedData = validateBudgetData(
    updateBudgetSchema,
    mergedData,
    "Invalid budget update"
  );

  const budget = await FarmBudget.findOneAndUpdate(
    {
      _id: budgetId,
      farmer: farmerId,
      isActive: true,
    },
    {
      $set: validatedData,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  return budget;
};


export const deleteBudget = async (userId, budgetId) => {
  const farmerId = await getFarmerId(userId);

  if (!mongoose.Types.ObjectId.isValid(budgetId)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const budget = await FarmBudget.findOneAndUpdate(
    {
      _id: budgetId,
      farmer: farmerId,
      isActive: true,
    },
    {
      $set: { isActive: false },
    },
    {
      new: true,
    }
  );

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  return budget;
};


export const getBudgetAnalysis = async (userId, budgetId) => {
  const farmerId = await getFarmerId(userId);

  if (!mongoose.Types.ObjectId.isValid(budgetId)) {
    throw new ApiError(400, "Invalid budget ID");
  }

  const budget = await FarmBudget.findOne({
    _id: budgetId,
    farmer: farmerId,
    isActive: true,
  });

  if (!budget) {
    throw new ApiError(404, "Budget not found");
  }

  await getOwnedCrop(farmerId, budget.crop);

  const actualExpense = await Activity.aggregate([
    {
      $match: {
        crop: budget.crop,
        isActive: true,
        activityDate: {
          $gte: budget.startDate,
          $lte: budget.endDate,
        },
      },
    },
    {
      $group: {
        _id: null,
        totalExpense: { $sum: "$cost" },
        totalActivities: { $sum: 1 },
      },
    },
  ]);

  const totalActualExpense =
    actualExpense[0]?.totalExpense ?? 0;

  const totalPlannedBudget = budget.totalBudget;

  const remainingBudget =
    totalPlannedBudget - totalActualExpense;

  const utilizationPercentage =
    totalPlannedBudget > 0
      ? Number(
          ((totalActualExpense / totalPlannedBudget) * 100).toFixed(2)
        )
      : 0;

  const categoryActuals = await Activity.aggregate([
    {
      $match: {
        crop: budget.crop,
        isActive: true,
        activityDate: {
          $gte: budget.startDate,
          $lte: budget.endDate,
        },
      },
    },
    {
      $group: {
        _id: "$activityType",
        actualExpense: { $sum: "$cost" },
      },
    },
  ]);

  const categoryBreakdown = budget.categoryBudgets.map(
    (category) => {
      const actual = categoryActuals.find(
        (item) => item._id === category.category
      );

      const actualAmount = actual?.actualExpense ?? 0;

      return {
        category: category.category,
        allocatedAmount: category.allocatedAmount,
        actualExpense: actualAmount,
        remainingAmount:
          category.allocatedAmount - actualAmount,
        exceeded:
          actualAmount > category.allocatedAmount,
      };
    }
  );

  return {
    budgetId: budget._id,
    crop: budget.crop,
    period: {
      startDate: budget.startDate,
      endDate: budget.endDate,
    },
    financialSummary: {
      totalPlannedBudget,
      totalActualExpense,
      remainingBudget,
      utilizationPercentage,
      totalActivities: actualExpense[0]?.totalActivities ?? 0,
    },
    categoryBreakdown,
    budgetStatus:
      remainingBudget < 0
        ? "exceeded"
        : remainingBudget === 0
          ? "fully_utilized"
          : "within_budget",
  };
};
