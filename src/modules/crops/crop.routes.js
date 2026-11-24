import {Router} from "express";
import { createCropController, getAllCropsController, getCropByIdController, updateCropController,deleteCropController } from "./crop.controller.js";
import { authenticateUser, authorizeRoles } from "../auth/auth.middleware.js";
const router= Router({mergeParams:true});

router.use(authenticateUser, authorizeRoles("farmer"));

router.post("/", createCropController);
router.get("/", getAllCropsController);
router.get("/:cropId", getCropByIdController);
router.patch("/:cropId", updateCropController);
router.delete("/:cropId", deleteCropController);

export default router;
