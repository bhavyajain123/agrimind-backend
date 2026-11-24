
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

import {createExpense,getAllExpenses,getExpenseById,updateExpense,deleteExpense,} from "./expense.service.js";


export const createExpenseController = asyncHandler(
  async (req, res) => {
    const expense = await createExpense(req.user.id,req.body);

    return res
      .status(201)
      .json(
        new ApiResponse(201,expense, "Expense created successfully")
      );
  }
);


export const getAllExpensesController = asyncHandler(
  async (req, res) => {
    const expenses = await getAllExpenses(req.user.id,
req.query
    );

    return res
      .status(200)
      .json(
        new ApiResponse(200,expenses,"Expenses fetched successfully" )
      );
  }
);


export const getExpenseByIdController = asyncHandler(
  async (req, res) => {
    const expense = await getExpenseById(
      req.user.id,
      req.params.expenseId
    );

    return res
      .status(200)
      .json(
        new ApiResponse(200,expense,"Expense fetched successfully" )
      );
  }
);

export const updateExpenseController = asyncHandler(
  async (req, res) => {
    if (Object.keys(req.body).length === 0) {
      throw new ApiError(400, "At least one field is required");
    }

    const expense = await updateExpense(
      req.user.id,
      req.params.expenseId,
      req.body
    );

    return res
      .status(200)
      .json(
        new ApiResponse(200,expense,"Expense updated successfully")
      );
  }
);


export const deleteExpenseController = asyncHandler(
  async (req, res) => {
    const expense = await deleteExpense(
      req.user.id,
      req.params.expenseId
    );

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          expense,
          "Expense deleted successfully"
        )
      );
  }
);
