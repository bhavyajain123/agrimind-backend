
import Farmer from "../farmers/farmer.model.js";
import Farm from "../farms/farm.model.js";
import Crop from "../crops/crop.model.js";
import FertilizerRecommendation from "./fertilizer-recommendation.model.js";
import ApiError from "../../utils/ApiError.js";

const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};

export const generateFertilizerRecommendation = async (
  userId,
  recommendationData
) => {
  const farmerId = await getFarmerId(userId);

  const {
    farmId,
    cropId,
    region,
    soilTest,
    growthStage,
    explanation,
  } = recommendationData;

  const farm = await Farm.findOne({
    _id: farmId,
    farmer: farmerId,
    isActive: true,
  });

  if (!farm) {
    throw new ApiError(404, "Farm not found or access denied");
  }

  const crop = await Crop.findOne({
    _id: cropId,
    farm: farm._id,
    isActive: true,
  });

  if (!crop) {
    throw new ApiError(404, "Crop not found in the selected farm");
  }

  if (
    !crop.cultivatedArea ||
    !crop.cultivatedArea.value ||
    !crop.cultivatedArea.unit
  ) {
    throw new ApiError(400, "Crop cultivated area is missing");
  }
  const recommendation = await FertilizerRecommendation.create({
    farmer: farmerId,
    farm: farm._id,
    crop: crop._id,
    cropName: crop.cropName,

    region,

    soilTest: {
      nitrogen: soilTest.nitrogen,
      phosphorus: soilTest.phosphorus,
      potassium: soilTest.potassium,
      ph: soilTest.ph,
      testedAt: soilTest.testedAt,
      nutrientUnit: soilTest.nutrientUnit,
    },

    farmArea: {
      value: crop.cultivatedArea.value,
      unit: crop.cultivatedArea.unit,
    },

    growthStage,

    recommendations: [],

    totalEstimatedCost: 0,

    explanation:
      explanation ||
      "Soil test recorded successfully. Crop-specific fertilizer calculations are pending verified regional agronomic data.",

    precautions: [
      "Do not apply fertilizer quantities based on this planning record.",
      "Use verified soil-test-based recommendations from the relevant agricultural authority.",
      "Consult a qualified agricultural expert before fertilizer application.",
    ],

    recommendationSource: "pending_verified_data",
    status: "pending_review",
  });

  return recommendation;
};

export const getFertilizerRecommendationHistory = async (userId) => {
  const farmerId = await getFarmerId(userId);

  return FertilizerRecommendation.find({
    farmer: farmerId,
    isActive: true,
  })
    .populate("farm", "farmName")
    .populate("crop", "cropName variety")
    .sort({ createdAt: -1 });
};

export const getFertilizerRecommendationById = async (
  userId,
  recommendationId
) => {
  const farmerId = await getFarmerId(userId);

  const recommendation = await FertilizerRecommendation.findOne({
    _id: recommendationId,
    farmer: farmerId,
    isActive: true,
  })
    .populate("farm", "farmName")
    .populate("crop", "cropName variety");

  if (!recommendation) {
    throw new ApiError(404, "Fertilizer recommendation not found");
  }

  return recommendation;
};

export const deleteFertilizerRecommendation = async (
  userId,
  recommendationId
) => {
  const farmerId = await getFarmerId(userId);

  const recommendation =
    await FertilizerRecommendation.findOneAndUpdate(
      {
        _id: recommendationId,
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

  if (!recommendation) {
    throw new ApiError(404, "Fertilizer recommendation not found");
  }

  return recommendation;
};
