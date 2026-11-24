
import { Router } from "express";
import {createExpertAccount,listUsers,getUserDetails,changeUserStatus,changeUserRole,getAdminStats,} from "./admin.controller.js";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

const router = Router();
router.use(authenticateUser, authorizeRoles("admin"));

router.get("/stats", getAdminStats);
router.post("/experts", createExpertAccount);
router.get("/users", listUsers);
router.get("/users/:id", getUserDetails);
router.patch("/users/:id/status", changeUserStatus);
router.patch("/users/:id/role", changeUserRole);

export default router;
