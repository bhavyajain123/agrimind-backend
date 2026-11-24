
import mongoose from "mongoose";

import Expense from "./expense.model.js";
import Farmer from "../farmers/farmer.model.js";
import Farm from "../farms/farm.model.js";
import Crop from "../crops/crop.model.js";
import ApiError from "../../utils/ApiError.js";
import {createExpenseSchema,updateExpenseSchema,} from "./expense.validation.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({
    user: userId,
  }).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};


const validateObjectId = (id, message) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {throw new ApiError(400, message);}
};


const getOwnedFarm = async (farmerId, farmId) => {
  validateObjectId(farmId, "Invalid farm ID");

  const farm = await Farm.findOne({ _id: farmId,farmer: farmerId,isActive: true,});

  if (!farm) {
    throw new ApiError(404, "Farm not found");
  }

  return farm;
};


const getOwnedCrop = async (farmerId, cropId) => {
  validateObjectId(cropId, "Invalid crop ID");

  const crop = await Crop.findOne({
    _id: cropId,
    isActive: true,
  }).populate({
    path: "farm",
    select: "farmer isActive",
  });

  if (
    !crop ||!crop.farm ||!crop.farm.isActive ||
    crop.farm.farmer.toString() !== farmerId.toString()
  ) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};


const validateExpenseData = (schema, data, message) => {
  const validation = schema.safeParse(data);

  if (!validation.success) {
    throw new ApiError(
      400,
      message,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  return validation.data;
};


export const createExpense = async (userId, expenseData) => {
  const farmerId = await getFarmerId(userId);

  const validatedData = validateExpenseData( createExpenseSchema,expenseData,"Invalid expense data");

  if (validatedData.farm) {
    await getOwnedFarm(farmerId, validatedData.farm);
  }

  if (validatedData.crop) {
    const crop = await getOwnedCrop(farmerId,validatedData.crop);

    if (
      validatedData.farm &&
      crop.farm._id.toString() !== validatedData.farm
    ) {
      throw new ApiError(400,"Selected crop does not belong to the selected farm");
    }
  }

  const expense = await Expense.create({
    ...validatedData,
    farmer: farmerId,
  });

  return expense;
};


export const getAllExpenses = async (userId, filters = {}) => {
  const farmerId = await getFarmerId(userId);

  const query = {farmer: farmerId,isActive: true,};

  if (filters.category) {
    query.category = filters.category;
  }

  if (filters.crop) {
    validateObjectId(filters.crop, "Invalid crop ID");

    await getOwnedCrop(farmerId, filters.crop);
    query.crop = filters.crop;
  }

  if (filters.farm) {
    validateObjectId(filters.farm, "Invalid farm ID");

    await getOwnedFarm(farmerId, filters.farm);
    query.farm = filters.farm;
  }

  if (filters.startDate || filters.endDate) {
    query.expenseDate = {};

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);

      if (Number.isNaN(startDate.getTime())) {
        throw new ApiError(400, "Invalid start date");
      }

      startDate.setHours(0, 0, 0, 0);
      query.expenseDate.$gte = startDate;
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);

      if (Number.isNaN(endDate.getTime())) {
        throw new ApiError(400, "Invalid end date");
      }

      endDate.setHours(23, 59, 59, 999);
      query.expenseDate.$lte = endDate;
    }

    if (
      query.expenseDate.$gte &&
      query.expenseDate.$lte &&
      query.expenseDate.$gte > query.expenseDate.$lte
    ) {
      throw new ApiError(
        400,
        "Start date cannot be after end date"
      );
    }
  }

  return Expense.find(query)
    .populate("crop", "cropName variety")
    .populate("farm", "farmName")
    .sort({ expenseDate: -1, createdAt: -1 });
};


export const getExpenseById = async (userId, expenseId) => {
  const farmerId = await getFarmerId(userId);

  validateObjectId(expenseId, "Invalid expense ID");

  const expense = await Expense.findOne({
    _id: expenseId,
    farmer: farmerId,
    isActive: true,
  })
    .populate("crop", "cropName variety")
    .populate("farm", "farmName");

  if (!expense) {
    throw new ApiError(404, "Expense not found");
  }

  return expense;
};

export const updateExpense = async (
  userId,
  expenseId,
  expenseData
) => {
  const farmerId = await getFarmerId(userId);

  validateObjectId(expenseId, "Invalid expense ID");

  const existingExpense = await Expense.findOne({
    _id: expenseId,
    farmer: farmerId,
    isActive: true,
  });

  if (!existingExpense) {
    throw new ApiError(404, "Expense not found");
  }

  const validatedData = validateExpenseData(
    updateExpenseSchema,
    expenseData,
    "Invalid expense update"
  );

  const updatedExpense = await Expense.findOneAndUpdate(
    {
      _id: expenseId,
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
  )
    .populate("crop", "cropName variety")
    .populate("farm", "farmName");

  return updatedExpense;
};

export const deleteExpense = async (userId, expenseId) => {
  const farmerId = await getFarmerId(userId);

  validateObjectId(expenseId, "Invalid expense ID");

  const expense = await Expense.findOneAndUpdate(
    {
      _id: expenseId,
      farmer: farmerId,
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

  if (!expense) {
    throw new ApiError(404, "Expense not found");
  }

  return expense;
};
