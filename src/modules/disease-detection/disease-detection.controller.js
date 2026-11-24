
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import { detectCropDisease,getDiseaseDetectionHistory,getDiseaseDetectionById,getDiseaseAdvisory,} from "./disease-detection.service.js";

export const detectDiseaseController = asyncHandler(
    async (req, res) => {

        const detection = await detectCropDisease(req.user.id,req.file);

        return res.status(201).json(
            new ApiResponse(201,
                {detection,detectionId: detection._id,createdAt: detection.createdAt,
                },
                "Crop disease detected and saved successfully"
            )
        );
    }
);


export const getDiseaseHistoryController = asyncHandler(
    async (req, res) => {

        const history = await getDiseaseDetectionHistory(
            req.user.id
        );

        return res.status(200).json(
            new ApiResponse(200,history,"Disease detection history fetched successfully")
        );
    }
);


export const getDiseaseByIdController = asyncHandler(
    async (req, res) => {

        const detection = await getDiseaseDetectionById(req.user.id, req.params.detectionId );

        return res.status(200).json(
            new ApiResponse(200,detection,"Disease detection record fetched successfully")
        );
    }
);

export const getDiseaseAdvisoryController = asyncHandler(
    async (req, res) => {
        const { detectionId } = req.params;

        const advisory = await getDiseaseAdvisory(req.user.id, detectionId);

        res.status(200).json(
            new ApiResponse(200, advisory,"Disease advisory fetched successfully")
        );
    }
);
