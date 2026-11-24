import { Router} from "express";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import {generateCropAdvisoryController,getAdvisoryHistoryController,getAdvisoryByIdController,} from "./advisory.controller.js";

const router = Router();

router.use(authenticateUser,authorizeRoles("farmer"));


router.get("/", getAdvisoryHistoryController);
router.get("/:advisoryId",getAdvisoryByIdController);
router.post("/:recommendationId", generateCropAdvisoryController);

export default router;
