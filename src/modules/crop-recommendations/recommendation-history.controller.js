
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {getRecommendationHistory, getRecommendationById,} from "./recommendation-history.service.js";

export const getRecommendationHistoryController = asyncHandler(
    async (req, res) => {

        const recommendations = await getRecommendationHistory(
            req.user.id
        );

        return res.status(200).json(
            new ApiResponse(200,recommendations,"Recommendation history fetched successfully")
        );
    }
);

export const getRecommendationByIdController = asyncHandler(
    async (req, res) => {

        const recommendation = await getRecommendationById( req.user.id,req.params.recommendationId);

        return res.status(200).json(
            new ApiResponse(200,recommendation,"Recommendation details fetched successfully")
        );
    }
);
