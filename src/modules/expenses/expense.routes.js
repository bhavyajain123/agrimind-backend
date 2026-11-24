
import { Router } from "express";

import {
  createExpenseController,
  getAllExpensesController,
  getExpenseByIdController,
  updateExpenseController,
  deleteExpenseController,
} from "./expense.controller.js";

import { authenticateUser, authorizeRoles } from "../auth/auth.middleware.js";
const router = Router();
router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createExpenseController);
router.get("/", getAllExpensesController);
router.get("/:expenseId", getExpenseByIdController);
router.patch("/:expenseId", updateExpenseController);
router.delete("/:expenseId", deleteExpenseController);

export default router;
