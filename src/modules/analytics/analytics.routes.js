
import { Router} from "express";

import {
  authenticateUser,
  authorizeRoles,
} from "../auth/auth.middleware.js";

import {
  getAnalyticsDashboardController,
} from "./analytics.controller.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.get("/dashboard", getAnalyticsDashboardController);

export default router;
