
import mongoose from "mongoose";
import Inventory from "../inventory/inventory.model.js";
import InventoryTransaction from "./transaction.model.js";
import Farmer from "../farmers/farmer.model.js";
import Crop from "../crops/crop.model.js";
import Farm from "../farms/farm.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");
  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};


const verifyCropOwnership = async (farmerId, cropId) => {
  if (!cropId) return null;

  const crop = await Crop.findOne({
    _id: cropId,
    isActive: true,
  }).select("_id farm");

  if (!crop) {
    throw new ApiError(404, "Crop not found");
  }

  const farm = await Farm.findOne({_id: crop.farm,farmer: farmerId,isActive: true,}).select("_id");
  if (!farm) {throw new ApiError(404, "Crop not found");
  }

  return crop._id;
};


const processStockTransaction = async (
  userId,
  inventoryId,
  transactionData,
  transactionType
) => {
  const farmerId = await getFarmerId(userId);

  const cropId = await verifyCropOwnership(
    farmerId,
    transactionData.crop
  );

  const session = await mongoose.startSession();

  let savedTransaction;

  try {
    await session.withTransaction(async () => {
      const inventory = await Inventory.findOne({_id: inventoryId,farmer: farmerId, isActive: true,}).session(session);

      if (!inventory) {
        throw new ApiError(404, "Inventory item not found");
      }

      const previousStock = inventory.currentStock;
      const quantity = transactionData.quantity;

      let newStock;

      if (transactionType === "stock_in") {
        newStock = previousStock + quantity;
      } else {
        if (quantity > previousStock) {
          throw new ApiError(400, "Insufficient stock available");
        }

        newStock = previousStock - quantity;
      }

      const unitPrice =
        transactionType === "stock_in"
          ? transactionData.unitPrice ?? inventory.unitPurchasePrice
          : 0;

      const totalAmount =
        transactionType === "stock_in"
          ? quantity * unitPrice
          : 0;

      const updatedInventory = await Inventory.findOneAndUpdate(
        { _id: inventoryId,farmer: farmerId,isActive: true,currentStock: previousStock,},
        {
          $set: {
            currentStock: newStock,
            ...(transactionType === "stock_in"
              ? { unitPurchasePrice: unitPrice }
              : {}),
          },
        },
        {new: true,runValidators: true,session,}
      );

      if (!updatedInventory) {
        throw new ApiError(409,"Stock changed during transaction. Please retry.");
      }

      const [transaction] = await InventoryTransaction.create(
        [
          {
            farmer: farmerId,
            inventory: inventoryId,
            transactionType,
            quantity: {value: quantity, unit: inventory.unit, },
            previousStock,
            newStock,
            unitPrice,
            totalAmount,
            purpose: transactionData.purpose || "",
            crop: cropId,
            notes: transactionData.notes || "",
            transactionDate:
              transactionData.transactionDate || new Date(),
          },
        ],
        { session }
      );

      savedTransaction = transaction;
    });

    return savedTransaction;
  } finally {
    await session.endSession();
  }
};


export const addStock = async (userId,inventoryId,transactionData) => {
  return processStockTransaction(
    userId,
    inventoryId,
    transactionData,
    "stock_in"
  );
};


export const removeStock = async (userId,inventoryId,transactionData) => {
  return processStockTransaction(
    userId,
    inventoryId,
    transactionData,
    "stock_out"
  );
};


export const adjustStock = async (
  userId,
  inventoryId,
  adjustmentData
) => {
  const farmerId = await getFarmerId(userId);

  const session = await mongoose.startSession();

  let savedTransaction;

  try {
    await session.withTransaction(async () => {
      const inventory = await Inventory.findOne({
        _id: inventoryId,
        farmer: farmerId,
        isActive: true,
      }).session(session);

      if (!inventory) {
        throw new ApiError(404, "Inventory item not found");
      }

      const previousStock = inventory.currentStock;
      const newStock = adjustmentData.newStock;
      const difference = Math.abs(newStock - previousStock);

      if (difference === 0) {
        throw new ApiError(
          400,
          "New stock is the same as current stock"
        );
      }

      const updatedInventory = await Inventory.findOneAndUpdate(
        {
          _id: inventoryId,
          farmer: farmerId,
          isActive: true,
          currentStock: previousStock,
        },
        {
          $set: { currentStock: newStock },
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!updatedInventory) {
        throw new ApiError(
          409,
          "Stock changed during adjustment. Please retry."
        );
      }

      const [transaction] = await InventoryTransaction.create(
        [
          {
            farmer: farmerId,
            inventory: inventoryId,
            transactionType: "adjustment",
            quantity: {
              value: difference,
              unit: inventory.unit,
            },
            previousStock,
            newStock,
            unitPrice: 0,
            totalAmount: 0,
            purpose: adjustmentData.purpose,
            crop: null,
            notes: adjustmentData.notes || "",
            transactionDate:
              adjustmentData.transactionDate || new Date(),
          },
        ],
        { session }
      );

      savedTransaction = transaction;
    });

    return savedTransaction;
  } finally {
    await session.endSession();
  }
};


export const getInventoryTransactions = async (userId,inventoryId) => {
  const farmerId = await getFarmerId(userId);

  const inventory = await Inventory.findOne({
    _id: inventoryId,
    farmer: farmerId,
  }).select("_id");

  if (!inventory) {
    throw new ApiError(404, "Inventory item not found");
  }

  return InventoryTransaction.find({inventory: inventoryId,farmer: farmerId,})
    .populate("crop", "cropName season")
    .sort({ transactionDate: -1, createdAt: -1 });
};
