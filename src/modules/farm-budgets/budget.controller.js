
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";

import {
  createBudget,
  getAllBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getBudgetAnalysis,
} from "./budget.service.js";

export const createBudgetController = asyncHandler(
  async (req, res) => {
    const budget = await createBudget(
      req.user.id,
      req.body
    );

    res.status(201).json(
      new ApiResponse(201,budget,"Crop budget created successfully")
    );
  }
);


export const getAllBudgetsController = asyncHandler(
  async (req, res) => {
    const budgets = await getAllBudgets(req.user.id);

    res.status(200).json(
      new ApiResponse( 200,budgets,"Crop budgets fetched successfully")
    );
  }
);

export const getBudgetByIdController = asyncHandler(
  async (req, res) => {
    const budget = await getBudgetById(
      req.user.id,
      req.params.budgetId
    );

    res.status(200).json(
      new ApiResponse(200,budget,"Crop budget fetched successfully")
    );
  }
);

export const updateBudgetController = asyncHandler(
  async (req, res) => {
    const budget = await updateBudget(
      req.user.id,
      req.params.budgetId,
      req.body
    );

    res.status(200).json(
      new ApiResponse(200,budget,"Crop budget updated successfully")
    );
  }
);

export const deleteBudgetController = asyncHandler(
  async (req, res) => {
    const budget = await deleteBudget(req.user.id,req.params.budgetId);

    res.status(200).json(
      new ApiResponse(200, budget, "Crop budget deleted successfully")
    );
  }
);

export const getBudgetAnalysisController = asyncHandler(
  async (req, res) => {
    const analysis = await getBudgetAnalysis(req.user.id, req.params.budgetId);

    res.status(200).json(
      new ApiResponse(200,analysis, "Budget analysis fetched successfully")
    );
  }
);
