import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";

import { authenticateUser } from "../auth/auth.middleware.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { askAssistant } from "./chatbot.service.js";

const messageSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z
    .array(z.object({ from: z.enum(["user", "bot"]), text: z.string().max(4000) }))
    .max(10)
    .default([]),
});

const router = Router();

router.post(
  "/message",
  authenticateUser,
  rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    keyGenerator: (req) => req.user.id,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many questions. Please wait a minute." },
  }),
  async (req, res, next) => {
    try {
      const input = messageSchema.safeParse(req.body);
      if (!input.success) throw new ApiError(400, "Please enter a question of up to 1000 characters");

      const reply = await askAssistant(input.data.message, input.data.history);
      res.status(200).json(new ApiResponse(200, { reply }, "Answer ready"));
    } catch (error) {
      next(error);
    }
  }
);

export default router;
