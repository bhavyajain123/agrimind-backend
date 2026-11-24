
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {getCropRecommendation,} from "./crop-recommendation.service.js";
import {saveRecommendation,} from "./recommendation-history.service.js";


export const recommendCrop = asyncHandler(async (req, res) => {

    const inputData = req.body;
    const recommendation = await getCropRecommendation(inputData);

    const savedRecommendation = await saveRecommendation(
        req.user.id,
        inputData,
        recommendation
    );

    return res.status(200).json(
        new ApiResponse( 200,
            {
                recommendation,
                historyId: savedRecommendation._id,
                createdAt: savedRecommendation.createdAt,
            },
            "Crop recommendation generated and saved successfully"
        )
    );
});
