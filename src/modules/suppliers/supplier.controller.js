
import { createSupplier,getAllSuppliers, getSupplierById,updateSupplier,deleteSupplier,} from "./supplier.service.js";
import {createSupplierSchema,updateSupplierSchema,supplierIdSchema,} from "./supplier.validation.js";

import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import asyncHandler from "../../utils/asyncHandler.js";


export const createSupplierController = asyncHandler(
  async (req, res) => {
    const validation = createSupplierSchema.safeParse(req.body);

    if (!validation.success) {
      throw new ApiError(
        400,
        validation.error.issues[0].message
      );
    }
    const supplier = await createSupplier(
      req.user.id,
      validation.data
    );

    return res.status(201).json(
      new ApiResponse(201, supplier, "Supplier created successfully")
    );
  }
);


export const getAllSuppliersController = asyncHandler(
  async (req, res) => {
    const suppliers = await getAllSuppliers(
      req.user.id,
      { search: req.query.search, category: req.query.category,}
    );

    return res.status(200).json(
      new ApiResponse(200, suppliers, "Suppliers fetched successfully")
    );
  }
);


export const getSupplierByIdController = asyncHandler(
  async (req, res) => {
    const validation = supplierIdSchema.safeParse({
      supplierId: req.params.supplierId,
    });

    if (!validation.success) {
      throw new ApiError(400, "Invalid supplier ID");
    }

    const supplier = await getSupplierById(
      req.user.id,
      validation.data.supplierId
    );

    return res.status(200).json(
      new ApiResponse(200, supplier, "Supplier fetched successfully")
    );
  }
);


export const updateSupplierController = asyncHandler(
  async (req, res) => {
    const idValidation = supplierIdSchema.safeParse({
      supplierId: req.params.supplierId,
    });

    if (!idValidation.success) {
      throw new ApiError(400, "Invalid supplier ID");
    }

    const validation = updateSupplierSchema.safeParse(req.body);

    if (!validation.success) {
      throw new ApiError(
        400,
        validation.error.issues[0].message
      );
    }

    const supplier = await updateSupplier(
      req.user.id,
      idValidation.data.supplierId,
      validation.data
    );

    return res.status(200).json(
      new ApiResponse(200, supplier, "Supplier updated successfully")
    );
  }
);


export const deleteSupplierController = asyncHandler(
  async (req, res) => {
    const validation = supplierIdSchema.safeParse({
      supplierId: req.params.supplierId,
    });

    if (!validation.success) {
      throw new ApiError(400, "Invalid supplier ID");
    }

    const supplier = await deleteSupplier(
      req.user.id,
      validation.data.supplierId
    );

    return res.status(200).json(
      new ApiResponse(200, supplier, "Supplier deleted successfully")
    );
  }
);
