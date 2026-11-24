
import { Router } from "express";

import {
  register,
  login,
  getProfile,
  updateProfile,
  syncFirebaseUser,
} from "./auth.controller.js";

import {
  authenticateUser,
  authorizeRoles,
    verifyFirebaseToken,
} from "./auth.middleware.js";


const router = Router();


router.post("/register", register);
router.post("/login", login);
router.post("/sync", verifyFirebaseToken, syncFirebaseUser);
router.get("/profile", authenticateUser, getProfile);
router.patch("/profile", authenticateUser, updateProfile);


router.get(
  "/admin-test",
  authenticateUser,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      user: req.user,
    });
  }
);

export default router;
