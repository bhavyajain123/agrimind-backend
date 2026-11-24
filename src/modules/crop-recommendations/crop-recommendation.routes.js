
import {Router} from "express";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import validate from "../../middleware/validate.js";

import {cropRecommendationSchema,} from "./crop-recommendation.validation.js";

import {recommendCrop,} from "./crop-recommendation.controller.js";

import {getRecommendationHistoryController,getRecommendationByIdController,} from "./recommendation-history.controller.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));


router.post("/predict",validate(cropRecommendationSchema),recommendCrop);
router.get("/history",getRecommendationHistoryController);
router.get("/history/:recommendationId", getRecommendationByIdController);

export default router;
