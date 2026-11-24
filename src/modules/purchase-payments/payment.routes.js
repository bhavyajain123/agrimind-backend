
import { Router } from "express";
import {createPurchasePaymentController,getPurchasePaymentsController,} from "./payment.controller.js";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/:purchaseId",createPurchasePaymentController);
router.get( "/:purchaseId", getPurchasePaymentsController);

export default router;
