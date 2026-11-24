
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

import {generateCropAdvisory, getAdvisoryHistory,getAdvisoryById,} from "./advisory.service.js";


export const generateCropAdvisoryController = asyncHandler(
    async (req, res) => {
const { recommendationId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(recommendationId)) {
            throw new ApiError(400, "Invalid recommendation ID");
        }

        const advisory = await generateCropAdvisory(req.user.id,recommendationId);

        return res.status(201).json(
            new ApiResponse(201,advisory,"Crop advisory generated successfully")
        );
    }
);
export const getAdvisoryHistoryController = asyncHandler(
    async (req, res) => {
        const advisories = await getAdvisoryHistory(req.user.id);

        return res.status(200).json(
            new ApiResponse(
                200,
                advisories,
                "Crop advisory history fetched successfully"
            )
        );
    }
);

export const getAdvisoryByIdController = asyncHandler(
    async (req, res) => {
        const { advisoryId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(advisoryId)) {
            throw new ApiError(400, "Invalid advisory ID");
        }

        const advisory = await getAdvisoryById(
            req.user.id,
            advisoryId
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                advisory,
                "Crop advisory fetched successfully"
            )
        );
    }
);
