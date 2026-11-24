
import { Router } from "express";
import {createCropSaleController,getCropSalesController,} from "./sale.controller.js";
import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router();


router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/",createCropSaleController);
router.get("/:cropId", getCropSalesController);

export default router;
