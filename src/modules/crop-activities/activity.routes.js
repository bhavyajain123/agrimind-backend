
import { Router } from "express";

import {createActivityController,getAllActivitiesController, getActivityByIdController,updateActivityController,deleteActivityController,getActivityExpenseSummaryController,} from "./activity.controller.js";
import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router({ mergeParams: true });


router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createActivityController);
router.get("/", getAllActivitiesController);
router.get("/summary", getActivityExpenseSummaryController);
router.get("/:activityId", getActivityByIdController);
router.patch("/:activityId", updateActivityController);
router.delete("/:activityId", deleteActivityController);

export default router;
