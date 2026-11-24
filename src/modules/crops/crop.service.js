
import Crop from "./crop.model.js";
import Farm from "../farms/farm.model.js";
import Farmer from "../farmers/farmer.model.js";
import ApiError from "../../utils/ApiError.js";


const toHectares = (value, unit) => {
  if (unit === "acre") {
    return value * 0.40468564224;
  }
  return value;
};


const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");

  if (!farmer){
    throw new ApiError(404, "Farmer profile not found");
  }
  return farmer._id;
};


const getOwnedFarm = async (userId, farmId) => {
const farmerId = await getFarmerId(userId);

  const farm = await Farm.findOne({_id: farmId,farmer: farmerId, isActive: true, });
  if (!farm) {throw new ApiError(404, "Farm not found"); }
  return farm;
};

const validateCultivatedArea = (cultivatedArea, farm) => {
  const cropArea = toHectares(cultivatedArea.value,cultivatedArea.unit);
  const totalFarmArea = toHectares( farm.landArea.value, farm.landArea.unit);

  if (cropArea > totalFarmArea + 0.000001) {
    throw new ApiError(400, "Cultivated area cannot exceed total farm area");
  }
};


const validateCropDates = (cropData) => {
  const sowingDate = new Date(cropData.sowingDate);
  const expectedHarvestDate = new Date(cropData.expectedHarvestDate);

  if (expectedHarvestDate <= sowingDate) {
    throw new ApiError(400,"Expected harvest date must be after sowing date" );
  }

  if (cropData.actualHarvestDate) {
    const actualHarvestDate = new Date(
      cropData.actualHarvestDate
    );

    if (actualHarvestDate < sowingDate) {
      throw new ApiError(400,"Actual harvest date cannot be before sowing date");
    }
  }
};


export const createCrop = async (userId, farmId, cropData) => {
  const farm = await getOwnedFarm(userId, farmId);

  validateCultivatedArea(cropData.cultivatedArea, farm);
  validateCropDates(cropData);

  const crop = await Crop.create({
    ...cropData,
    farm: farm._id,
  });

  return crop;
};


export const getAllCrops = async (userId, farmId) => {
  const farm = await getOwnedFarm(userId, farmId);

  const crops = await Crop.find({farm: farm._id,isActive: true,}).sort({ createdAt: -1 });
  return crops;
};


export const getCropById = async (
  userId,
  farmId,
  cropId
) => {
  const farm = await getOwnedFarm(userId, farmId);

  const crop = await Crop.findOne({
    _id: cropId,
    farm: farm._id,
    isActive: true,
  });

  if (!crop) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};


export const updateCrop = async (userId,farmId,cropId,cropData) => {
  const farm = await getOwnedFarm(userId, farmId);

  const existingCrop = await Crop.findOne({_id: cropId,farm: farm._id,isActive: true, });

  if (!existingCrop) {
    throw new ApiError(404, "Crop not found");
  }


  const updatedData = {
    sowingDate: cropData.sowingDate ?? existingCrop.sowingDate,
    expectedHarvestDate:
      cropData.expectedHarvestDate ??
      existingCrop.expectedHarvestDate,
    actualHarvestDate:
      cropData.actualHarvestDate !== undefined
        ? cropData.actualHarvestDate
        : existingCrop.actualHarvestDate,
  };

  validateCropDates(updatedData);

  const cultivatedArea =
    cropData.cultivatedArea ?? existingCrop.cultivatedArea;

  validateCultivatedArea(cultivatedArea, farm);

  const crop = await Crop.findOneAndUpdate(
    { _id: cropId,farm: farm._id,isActive: true, },
    {$set: cropData,},
    {new: true,runValidators: true,}
  );

  if (!crop) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};

export const deleteCrop = async (userId,farmId,cropId) => {
  const farm = await getOwnedFarm(userId, farmId);

  const crop = await Crop.findOneAndUpdate(
    { _id: cropId,farm: farm._id,isActive: true,},
    {
      $set: { isActive: false },
    },
    {
      new: true,
    }
  );

  if (!crop) {
    throw new ApiError(404, "Crop not found");
  }

  return crop;
};
