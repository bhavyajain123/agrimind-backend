
import { Router } from "express";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import {
  generateFertilizerRecommendationController,
  getFertilizerRecommendationHistoryController,
  getFertilizerRecommendationByIdController,
  deleteFertilizerRecommendationController,
} from "./fertilizer-recommendation.controller.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.get("/", getFertilizerRecommendationHistoryController);
router.post("/", generateFertilizerRecommendationController);
router.get("/:recommendationId", getFertilizerRecommendationByIdController);
router.delete("/:recommendationId",deleteFertilizerRecommendationController);

export default router;
