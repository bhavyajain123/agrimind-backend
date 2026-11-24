
import { Router} from "express";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import {createBudgetController,getAllBudgetsController,getBudgetByIdController,updateBudgetController,deleteBudgetController,getBudgetAnalysisController,} from "./budget.controller.js";

const router = Router();


router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createBudgetController);
router.get("/", getAllBudgetsController);
router.get("/:budgetId/analysis", getBudgetAnalysisController);
router.get("/:budgetId", getBudgetByIdController);
router.patch("/:budgetId", updateBudgetController);
router.delete("/:budgetId", deleteBudgetController);

export default router;
