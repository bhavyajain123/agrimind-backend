
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import {getCurrentWeather,getWeatherForecast, getWeatherAlerts,  getWeatherHistory,} from "./weather.service.js";

export const getCurrentWeatherController = asyncHandler(
  async (req, res) => {
    const { farmId } = req.params;

    const weather = await getCurrentWeather(req.user.id,farmId);

    return res.status(200).json(new ApiResponse(200, weather,"Current weather fetched successfully"));
  }
);

export const getWeatherForecastController = asyncHandler(
  async (req, res) => { const { farmId } = req.params;
const forecast = await getWeatherForecast(req.user.id,farmId);

    return res.status(200).json(
      new ApiResponse(200,forecast,"Weather forecast fetched successfully")
    );
  }
);

export const getWeatherAlertsController = asyncHandler(
  async (req, res) => {const { farmId } = req.params;
    const alerts = await getWeatherAlerts( req.user.id,farmId);

    return res.status(200).json(
      new ApiResponse( 200, alerts, "Weather alerts fetched successfully")
    );
  }
);

export const getWeatherHistoryController = asyncHandler(
  async (req, res) => {const {farmId} = req.params;

    const history = await getWeatherHistory(req.user.id,farmId,req.validatedQuery);
    return res.status(200).json(
      new ApiResponse(200, history,"Weather history fetched successfully")
    );
  }
);
