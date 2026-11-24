
import Farm from "./farm.model.js";
import Farmer from "../farmers/farmer.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");
  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }
  return farmer._id;
};

export const createFarm = async (userId, farmData) => {
  const farmerId = await getFarmerId(userId);
  const farm = await Farm.create({
    ...farmData,
    farmer: farmerId,
  });

  return farm;
};


export const getAllFarms = async (userId) => {
  const farmerId = await getFarmerId(userId);

  const farms = await Farm.find({
    farmer: farmerId,
    isActive: true,
  }).sort({ createdAt: -1 });

  return farms;
};

export const getFarmById = async (userId, farmId) => {
  const farmerId = await getFarmerId(userId);

  const farm = await Farm.findOne({_id: farmId,farmer: farmerId,isActive: true,});

  if (!farm) {throw new ApiError(404, "Farm not found");}

  return farm;
};

export const updateFarm = async (userId, farmId, farmData) => {
  const farmerId = await getFarmerId(userId);
  const updateData = {};


  if (farmData.location) {
    for (const [key, value] of Object.entries(farmData.location)) {
      if (key === "coordinates" && value) {
        for (const [coordinate, coordinateValue] of Object.entries(value)) {
          updateData[`location.coordinates.${coordinate}`] = coordinateValue;
        }
      } else {updateData[`location.${key}`] = value;}
    }
  }


  if (farmData.landArea) {
    for (const [key, value] of Object.entries(farmData.landArea)) {
      updateData[`landArea.${key}`] = value;
    }
  }


  for (const [key, value] of Object.entries(farmData)) {
    if (key !== "location" && key !== "landArea") {
      updateData[key] = value;
    }
  }

  const farm = await Farm.findOneAndUpdate(
    { _id: farmId,farmer: farmerId,isActive: true,},
    {$set: updateData,
    },
    { new: true,runValidators: true,}
  );

  if (!farm) {
    throw new ApiError(404, "Farm not found");
  }

  return farm;
};


export const deleteFarm = async (userId, farmId) => {
  const farmerId = await getFarmerId(userId);

  const farm = await Farm.findOneAndUpdate(
    {_id: farmId, farmer: farmerId,isActive: true,},
    {$set: { isActive: false },
    },
    {new: true,
    }
  );

  if (!farm) {
    throw new ApiError(404, "Farm not found");
  }

  return farm;
};
