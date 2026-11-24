
import { getAllDiseaseInformation,getDiseaseInformationByClass,getDiseaseInformationByCrop,} from "./disease-information.service.js";

import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import asyncHandler from "../../utils/asyncHandler.js";


export const getAllDiseaseInformationController = asyncHandler(
  async (req, res) => {
    const diseases = getAllDiseaseInformation();

    res.status(200).json(
      new ApiResponse(200,diseases,"Disease information fetched successfully")
    );
  }
);


export const getDiseaseInformationByClassController = asyncHandler(
  async (req, res) => {
    const { className } = req.params;

    const disease = getDiseaseInformationByClass(className);

    if (!disease) {
      throw new ApiError(404, "Disease information not found");
    }

    res.status(200).json(
      new ApiResponse(200, disease,"Disease information fetched successfully")
    );
  }
);

export const getDiseaseInformationByCropController = asyncHandler(
  async (req, res) => {
    const { crop } = req.params;

    const diseases = getDiseaseInformationByCrop(crop);

    if (diseases.length === 0) {
      throw new ApiError(404, "No disease information found for this crop");
    }

    res.status(200).json(
      new ApiResponse(200, diseases,"Crop disease information fetched successfully")
    );
  }
);
