
import { Router} from "express";

import {getAllDiseaseInformationController,getDiseaseInformationByClassController,getDiseaseInformationByCropController,} from "./disease-information.controller.js";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router();


router.use(authenticateUser, authorizeRoles("farmer"));
router.get("/", getAllDiseaseInformationController);
router.get("/crop/:crop", getDiseaseInformationByCropController);
router.get("/class/:className", getDiseaseInformationByClassController);

export default router;
