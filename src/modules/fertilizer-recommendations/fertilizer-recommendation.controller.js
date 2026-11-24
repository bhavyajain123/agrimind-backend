
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

import {
  generateFertilizerRecommendation,
  getFertilizerRecommendationHistory,
  getFertilizerRecommendationById,
  deleteFertilizerRecommendation,
} from "./fertilizer-recommendation.service.js";

import {
  createFertilizerRecommendationSchema,
  fertilizerRecommendationIdSchema,
} from "./fertilizer-recommendation.validation.js";

export const generateFertilizerRecommendationController = asyncHandler(
  async (req, res) => {
    const validation = createFertilizerRecommendationSchema.safeParse(
      req.body
    );

    if (!validation.success) {
      throw new ApiError(
        400,
        validation.error.issues[0]?.message || "Invalid recommendation input"
      );
    }

    const recommendation = await generateFertilizerRecommendation(
      req.user.id,
      validation.data
    );

    return res.status(201).json(
      new ApiResponse(
        201,
        recommendation,
        "Soil test planning record created successfully"
      )
    );
  }
);

export const getFertilizerRecommendationHistoryController = asyncHandler(
  async (req, res) => {
    const recommendations = await getFertilizerRecommendationHistory(
      req.user.id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        recommendations,
        "Fertilizer recommendation history fetched successfully"
      )
    );
  }
);

export const getFertilizerRecommendationByIdController = asyncHandler(
  async (req, res) => {
    const validation = fertilizerRecommendationIdSchema.safeParse(
      req.params.recommendationId
    );

    if (!validation.success) {
      throw new ApiError(400, "Invalid fertilizer recommendation ID");
    }

    const recommendation = await getFertilizerRecommendationById(
      req.user.id,
      validation.data
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        recommendation,
        "Fertilizer recommendation fetched successfully"
      )
    );
  }
);

export const deleteFertilizerRecommendationController = asyncHandler(
  async (req, res) => {
    const validation = fertilizerRecommendationIdSchema.safeParse(
      req.params.recommendationId
    );

    if (!validation.success) {
      throw new ApiError(400, "Invalid fertilizer recommendation ID");
    }

    const recommendation = await deleteFertilizerRecommendation(
      req.user.id,
      validation.data
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        recommendation,
        "Fertilizer recommendation deleted successfully"
      )
    );
  }
);
