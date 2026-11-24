
import { Router } from "express";

import {createInventoryController,getAllInventoryController,getInventoryByIdController,updateInventoryController,deleteInventoryController,getLowStockInventoryController,} from "./inventory.controller.js";
import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createInventoryController);
router.get("/", getAllInventoryController);
router.get("/low-stock", getLowStockInventoryController);
router.get("/:id", getInventoryByIdController);
router.patch("/:id", updateInventoryController);
router.delete("/:id", deleteInventoryController);

export default router;
