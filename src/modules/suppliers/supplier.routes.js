
import { Router } from "express";

import {createSupplierController,getAllSuppliersController,getSupplierByIdController,updateSupplierController,deleteSupplierController,} from "./supplier.controller.js";
import { authenticateUser, authorizeRoles } from "../auth/auth.middleware.js";

const router = Router();


router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createSupplierController);
router.get("/", getAllSuppliersController);
router.get("/:supplierId", getSupplierByIdController);
router.patch("/:supplierId", updateSupplierController);
router.delete("/:supplierId", deleteSupplierController);

export default router;
