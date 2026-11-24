
import { Router} from "express";
import {getCurrentWeatherController,getWeatherForecastController,getWeatherAlertsController,getWeatherHistoryController} from "./weather.controller.js";

import {authenticateUser,authorizeRoles,} from "../auth/auth.middleware.js";

import validate from "../../middleware/validate.js";

import {farmWeatherParamsSchema,weatherHistoryQuerySchema,} from "./weather.validation.js";

const router = Router();

router.use(authenticateUser, authorizeRoles("farmer"));

router.get(
  "/current/:farmId",
  validate(farmWeatherParamsSchema, "params"),
  getCurrentWeatherController
);

router.get(
  "/forecast/:farmId",
  validate(farmWeatherParamsSchema, "params"),
  getWeatherForecastController
);

router.get(
  "/alerts/:farmId",
  validate(farmWeatherParamsSchema, "params"),
  getWeatherAlertsController
);
router.get(
  "/history/:farmId",
  validate(farmWeatherParamsSchema, "params"),
  validate(weatherHistoryQuerySchema, "query"),
  getWeatherHistoryController
);

export default router;
