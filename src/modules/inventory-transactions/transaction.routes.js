import {Router} from "express";

import { stockInController, stockOutController, stockAdjustmentController, getInventoryTransactionsController } from "./transaction.controller.js";

import { authenticateUser, authorizeRoles } from "../auth/auth.middleware.js";
const router = Router();
router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/:inventoryId/stock-in", stockInController);
router.post("/:inventoryId/stock-out", stockOutController);
router.post("/:inventoryId/adjust", stockAdjustmentController);
router.get("/:inventoryId/history", getInventoryTransactionsController);

export default router;
