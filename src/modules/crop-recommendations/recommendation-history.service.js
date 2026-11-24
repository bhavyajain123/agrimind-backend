
import mongoose from "mongoose";

import Farmer from "../farmers/farmer.model.js";
import Recommendation from "./recommendation.model.js";
import ApiError from "../../utils/ApiError.js";


const getFarmerId = async (userId) => {
    const farmer = await Farmer.findOne({ user: userId });

    if (!farmer) {
        throw new ApiError(404, "Farmer profile not found");
    }
    return farmer._id;
};

export const saveRecommendation = async (userId,inputParameters, prediction) => {
    const farmerId = await getFarmerId(userId);

    const recommendation = await Recommendation.create({
        farmer: farmerId,
        inputParameters,
        recommendedCrop: prediction.recommendedCrop,
        confidence: prediction.confidence,
        alternatives: prediction.alternatives,
    });

    return recommendation;
};


export const getRecommendationHistory = async (userId) => {
    const farmerId = await getFarmerId(userId);

    const recommendations = await Recommendation.find({
        farmer: farmerId,
    }).sort({ createdAt: -1 });

    return recommendations;
};

export const getRecommendationById = async (userId, recommendationId) => {
    if (!mongoose.Types.ObjectId.isValid(recommendationId)) {
        throw new ApiError(400, "Invalid recommendation ID");
    }

    const farmerId = await getFarmerId(userId);

    const recommendation = await Recommendation.findOne({
        _id: recommendationId,
        farmer: farmerId,
    });

    if (!recommendation) {
        throw new ApiError(404, "Recommendation not found");
    }

    return recommendation;
};
