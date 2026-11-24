
import { Router } from "express";
import { authenticateUser, authorizeRoles } from "../auth/auth.middleware.js";
import { getCropProfitabilityController } from "./profitability.controller.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.get("/:cropId", getCropProfitabilityController);
export default router;
