
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import {createCropSale, getCropSales,} from "./sale.service.js";
import {createCropSaleSchema,cropSaleIdSchema,} from "./sale.validation.js";


export const createCropSaleController = asyncHandler(
  async (req, res) => {
    const validation = createCropSaleSchema.safeParse(req.body);

    if (!validation.success) {
      throw new ApiError(400,validation.error.issues[0].message);
    }

    const sale = await createCropSale( req.user.id,validation.data);

    return res.status(201).json(
      new ApiResponse(201,sale,"Crop sale recorded successfully")
    );
  }
);


export const getCropSalesController = asyncHandler(
  async (req, res) => {

    const validation = cropSaleIdSchema.safeParse({saleId: req.params.cropId,});

    if (!validation.success) {
      throw new ApiError(400, "Invalid crop ID");
    }

    const sales = await getCropSales(req.user.id,validation.data.saleId);

    return res.status(200).json(
      new ApiResponse(200, sales,"Crop sales fetched successfully")
    );
  }
);
