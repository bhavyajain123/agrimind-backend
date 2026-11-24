
import { Router} from "express";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import {detectDiseaseController,getDiseaseHistoryController, getDiseaseByIdController,getDiseaseAdvisoryController,} from "./disease-detection.controller.js";
import {uploadDiseaseImage,} from "./disease-detection.upload.js";

const router = Router();


router.use(
    authenticateUser,
    authorizeRoles("farmer")
);


router.post(
    "/predict",
    uploadDiseaseImage,
    detectDiseaseController
);


router.get(
    "/history",
    getDiseaseHistoryController
);


router.get(
    "/history/:detectionId",
    getDiseaseByIdController
);
router.get(
    "/:detectionId/advisory",
    getDiseaseAdvisoryController
);

export default router;
