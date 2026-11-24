
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {addStock,removeStock,adjustStock,getInventoryTransactions,} from "./transaction.service.js";

import {stockInSchema, stockOutSchema, stockAdjustmentSchema, transactionInventoryIdSchema,
} from "./transaction.validation.js";

const validateInput = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ApiError(400,"Invalid transaction data",result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }
  return result.data;
};


export const stockInController = asyncHandler(
  async (req, res) => {
  const inventoryId = validateInput(transactionInventoryIdSchema,req.params.inventoryId);

    const transactionData = validateInput(stockInSchema,req.body);

    const transaction = await addStock( req.user.id, inventoryId,transactionData );

    return res.status(201).json(
      new ApiResponse(201,transaction,"Stock added successfully")
    );
  }
);


export const stockOutController = asyncHandler(
  async (req, res) => {
    const inventoryId = validateInput(transactionInventoryIdSchema,req.params.inventoryId);

    const transactionData = validateInput(stockOutSchema,req.body);
    const transaction = await removeStock(req.user.id,inventoryId,transactionData);

    return res.status(201).json(
      new ApiResponse(201,transaction,"Stock removed successfully")
    );
  }
);


export const stockAdjustmentController = asyncHandler(
  async (req, res) => {
    const inventoryId = validateInput(
      transactionInventoryIdSchema,
      req.params.inventoryId
    );

    const adjustmentData = validateInput(
      stockAdjustmentSchema,
      req.body
    );

    const transaction = await adjustStock(req.user.id,inventoryId,adjustmentData);

    return res.status(201).json(
      new ApiResponse(201,transaction,"Stock adjusted successfully")
    );
  }
);


export const getInventoryTransactionsController = asyncHandler(
  async (req, res) => {
    const inventoryId = validateInput(transactionInventoryIdSchema, req.params.inventoryId);

    const transactions = await getInventoryTransactions(
      req.user.id,
      inventoryId
    );

    return res.status(200).json(
      new ApiResponse(200,transactions, "Inventory transaction history fetched successfully")
    );
  }
);
