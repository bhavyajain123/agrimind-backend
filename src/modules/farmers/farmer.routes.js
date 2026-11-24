import {Router} from "express";
import{createProfile, getProfile, updateProfile} from "./farmer.controller.js";

import {authenticateUser, authorizeRoles} from "../auth/auth.middleware.js";
const router= Router();

router.use(authenticateUser, authorizeRoles("farmer"));
router.post("/profile", createProfile);
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);

export default router;
