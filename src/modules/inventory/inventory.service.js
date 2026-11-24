
import Inventory from "./inventory.model.js";
import Farmer from "../farmers/farmer.model.js";
import ApiError from "../../utils/ApiError.js";

const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");

  if (!farmer) {throw new ApiError(404, "Farmer profile not found"); }
  return farmer._id;
};

export const createInventory = async (userId, inventoryData) => {
  const farmerId = await getFarmerId(userId);

  const inventory = await Inventory.create({
    ...inventoryData,
    farmer: farmerId,
  });

  return inventory;
};
export const getAllInventory = async (userId, filters = {}) => {
  const farmerId = await getFarmerId(userId);
  const query = {farmer: farmerId,isActive: true,};

  if (filters.category) { query.category = filters.category;}

  if (filters.search) {query.itemName = {$regex: filters.search,$options: "i", };
  }

  return Inventory.find(query).sort({ createdAt: -1 });
};

export const getInventoryById = async (userId, inventoryId) => {
  const farmerId = await getFarmerId(userId);

  const inventory = await Inventory.findOne({_id: inventoryId,farmer: farmerId,isActive: true,
  });

  if (!inventory) {
    throw new ApiError(404, "Inventory item not found");
  }

  return inventory;
};

export const updateInventory = async (userId,inventoryId,inventoryData) => {
  const farmerId = await getFarmerId(userId);
  const inventory = await Inventory.findOneAndUpdate(
    {_id: inventoryId, farmer: farmerId,isActive: true,},
    {$set: inventoryData,},
    {new: true,runValidators: true,}
  );

  if (!inventory) {
    throw new ApiError(404, "Inventory item not found");
  }

  return inventory;
};

export const deleteInventory = async (userId, inventoryId) => {
  const farmerId = await getFarmerId(userId);

  const inventory = await Inventory.findOneAndUpdate(
    { _id: inventoryId,farmer: farmerId,isActive: true,},
    {
      $set: { isActive: false },
    },
    {new: true,}
  );

  if (!inventory) {
    throw new ApiError(404, "Inventory item not found");
  }

  return inventory;
};


export const getLowStockInventory = async (userId) => {
  const farmerId = await getFarmerId(userId);

  return Inventory.find({
    farmer: farmerId,
    isActive: true,
    $expr: {
      $lte: ["$currentStock", "$minimumStock"],
    },
  }).sort({ currentStock: 1 });
};
