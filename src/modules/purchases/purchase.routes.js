
import { Router } from "express";

import {
  createPurchaseController,
  getAllPurchasesController,
  getPurchaseByIdController,
  deletePurchaseController,
    getSupplierPurchaseHistoryController,
  getPurchasePaymentSummaryController,
   getSupplierFinancialSummaryController,
    getMonthlyPurchaseAnalyticsController,
    getPurchaseDateRangeReportController,
} from "./purchase.controller.js";

import {
  authenticateUser,
  authorizeRoles,
} from "../auth/auth.middleware.js";

const router = Router();


router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createPurchaseController);
router.get("/", getAllPurchasesController);
router.get("/payment-summary",getPurchasePaymentSummaryController);
router.get(
  "/supplier-financial-summary",
  getSupplierFinancialSummaryController
);
router.get(
  "/monthly-analytics",
  getMonthlyPurchaseAnalyticsController
);
router.get(
  "/date-range-report",
  getPurchaseDateRangeReportController
);
router.get(
  "/supplier/:supplierId/history",
  getSupplierPurchaseHistoryController
);
router.get("/:purchaseId", getPurchaseByIdController);
router.delete("/:purchaseId", deletePurchaseController);

export default router;
