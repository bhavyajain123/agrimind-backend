
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

import {getCropProfitability,} from "./profitability.service.js";


export const getCropProfitabilityController = asyncHandler(
  async (req, res) => {

    const cropId = req.params.cropId;

    if (!/^[0-9a-fA-F]{24}$/.test(cropId)) {
      throw new ApiError(400, "Invalid crop ID");
    }
    const report = await getCropProfitability(
      req.user.id,
      cropId
    );

    return res.status(200).json(
      new ApiResponse(200,report,"Crop profitability report fetched successfully")
    );
  }
);
