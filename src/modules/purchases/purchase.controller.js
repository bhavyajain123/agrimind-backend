
import {createPurchase, getAllPurchases, getPurchaseById,deletePurchase,getSupplierPurchaseHistory, getPurchasePaymentSummary, getSupplierFinancialSummary,  getMonthlyPurchaseAnalytics, getPurchaseDateRangeReport,} from "./purchase.service.js";

import {createPurchaseSchema,purchaseIdSchema, purchaseDateRangeSchema,
} from "./purchase.validation.js";

import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";

export const createPurchaseController = asyncHandler(
  async (req, res) => {
    const validation = createPurchaseSchema.safeParse(req.body);

    if (!validation.success) {
      throw new ApiError(
        400,
        validation.error.issues[0].message
      );
    }

    const purchase = await createPurchase(
      req.user.id,
      validation.data
    );

    return res.status(201).json(
      new ApiResponse(
        201,
        purchase,
        "Purchase created successfully"
      )
    );
  }
);

export const getAllPurchasesController = asyncHandler(
  async (req, res) => {
    const purchases = await getAllPurchases(req.user.id);

    return res.status(200).json(
      new ApiResponse(
        200,
        purchases,
        "Purchases fetched successfully"
      )
    );
  }
);

export const getPurchaseByIdController = asyncHandler(
  async (req, res) => {
    const validation = purchaseIdSchema.safeParse({
      purchaseId: req.params.purchaseId,
    });

    if (!validation.success) {
      throw new ApiError(400, "Invalid purchase ID");
    }

    const purchase = await getPurchaseById(
      req.user.id,
      validation.data.purchaseId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        purchase,
        "Purchase fetched successfully"
      )
    );
  }
);


export const deletePurchaseController = asyncHandler(
  async (req, res) => {
    const validation = purchaseIdSchema.safeParse({
      purchaseId: req.params.purchaseId,
    });

    if (!validation.success) {
      throw new ApiError(400, "Invalid purchase ID");
    }

    const purchase = await deletePurchase(
      req.user.id,
      validation.data.purchaseId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        purchase,
        "Purchase deleted successfully"
      )
    );
  }
);

export const getSupplierPurchaseHistoryController = asyncHandler(
  async (req, res) => {
    const supplierId = req.params.supplierId;

    const validation = purchaseIdSchema.safeParse({
      purchaseId: supplierId,
    });

    if (!validation.success) {
      throw new ApiError(400, "Invalid supplier ID");
    }

    const history = await getSupplierPurchaseHistory(
      req.user.id,
      validation.data.purchaseId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        history,
        "Supplier purchase history fetched successfully"
      )
    );
  }
);

export const getPurchasePaymentSummaryController = asyncHandler(
  async (req, res) => {const summary = await getPurchasePaymentSummary(req.user.id);
    return res.status(200).json(
      new ApiResponse(200, summary, "Purchase payment summary fetched successfully" )
    );
  }
);

export const getSupplierFinancialSummaryController = asyncHandler(
  async (req, res) => {
    const summary = await getSupplierFinancialSummary(req.user.id);

    return res.status(200).json(
      new ApiResponse(
        200,
        summary,
        "Supplier financial summary fetched successfully"
      )
    );
  }
);

export const getMonthlyPurchaseAnalyticsController = asyncHandler(
  async (req, res) => {
    const analytics = await getMonthlyPurchaseAnalytics(req.user.id);

    return res.status(200).json(
      new ApiResponse(
        200,
        analytics,
        "Monthly purchase analytics fetched successfully"
      )
    );
  }
);

export const getPurchaseDateRangeReportController = asyncHandler(
  async (req, res) => {
    const validation = purchaseDateRangeSchema.safeParse(req.query);

    if (!validation.success) {
      throw new ApiError(
        400,
        validation.error.issues[0].message
      );
    }

    const { startDate, endDate } = validation.data;

    const report = await getPurchaseDateRangeReport(
      req.user.id,
      startDate,
      endDate
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          startDate,
          endDate,
          ...report,
        },
        "Purchase date range report fetched successfully"
      )
    );
  }
);
