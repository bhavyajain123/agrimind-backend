
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {createInventory,getAllInventory,getInventoryById, updateInventory,deleteInventory,  getLowStockInventory,} from "./inventory.service.js";

import {createInventorySchema,updateInventorySchema,inventoryIdSchema,} from "./inventory.validation.js";

const validateInput = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ApiError(400,"Invalid inventory data",result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }
  return result.data;
};

export const createInventoryController = asyncHandler(
  async (req, res) => {const inventoryData = validateInput(createInventorySchema,req.body);

    const inventory = await createInventory(req.user.id,inventoryData);

    return res.status(201).json(
      new ApiResponse(201,inventory, "Inventory item created successfully")
    );
  }
);

export const getAllInventoryController = asyncHandler(
  async (req, res) => {
    const inventory = await getAllInventory(
      req.user.id,
      {category: req.query.category, search: req.query.search, }
    );

    return res.status(200).json(
      new ApiResponse( 200,inventory,"Inventory fetched successfully")
    );
  }
);

export const getInventoryByIdController = asyncHandler(
  async (req, res) => {const inventoryId = validateInput(inventoryIdSchema,req.params.id);

    const inventory = await getInventoryById(req.user.id,inventoryId );

    return res.status(200).json(
      new ApiResponse(
        200,
        inventory,
        "Inventory details fetched successfully"
      )
    );
  }
);

export const updateInventoryController = asyncHandler(
  async (req, res) => {
    const inventoryId = validateInput(inventoryIdSchema,req.params.id);

    const inventoryData = validateInput(
      updateInventorySchema,
      req.body
    );

    if (Object.keys(inventoryData).length === 0) {
      throw new ApiError(400, "No fields provided for update");
    }

    const inventory = await updateInventory(req.user.id, inventoryId,inventoryData);

    return res.status(200).json(
      new ApiResponse(200,inventory,"Inventory updated successfully")
    );
  }
);

export const deleteInventoryController = asyncHandler(
  async (req, res) => {
    const inventoryId = validateInput( inventoryIdSchema, req.params.id);
    const inventory = await deleteInventory(req.user.id, inventoryId);

    return res.status(200).json(
      new ApiResponse(200,inventory, "Inventory deleted successfully")
    );
  }
);

export const getLowStockInventoryController = asyncHandler(
  async (req, res) => {
    const inventory = await getLowStockInventory(req.user.id);

    return res.status(200).json(
      new ApiResponse(200,inventory,"Low stock inventory fetched successfully")
    );
  }
);
