import {Router} from "express";
import { createFarmController, getAllFarmsController,getFarmByIdController,updateFarmController,deleteFarmController } from "./farm.controller.js";
import { authenticateUser,authorizeRoles } from "../auth/auth.middleware.js";

const router= Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/", createFarmController);
router.get("/", getAllFarmsController);
router.get("/:id", getFarmByIdController);
router.patch("/:id", updateFarmController);
router.delete("/:id", deleteFarmController);

export default router;
