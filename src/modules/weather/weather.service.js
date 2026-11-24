
import axios from "axios";
import Farm from "../farms/farm.model.js";
import Farmer from "../farmers/farmer.model.js";
import Weather from "./weather.model.js";

import ApiError from "../../utils/ApiError.js";

import {getWeatherDescription,getWeatherSeverity,generateWeatherAlerts,} from "./weather.utils.js";

const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

const convertLocalTimeToUTC = (localDateTime, offsetSeconds = 0) => {
  const localAsUTC = new Date(`${localDateTime}:00Z`);

  return new Date( localAsUTC.getTime() - offsetSeconds * 1000);
};

const getFarmerId = async (userId) => {
  const farmer = await Farmer.findOne({ user: userId }).select("_id");

  if (!farmer) {
    throw new ApiError(404, "Farmer profile not found");
  }

  return farmer._id;
};

const getFarmWithOwnership = async (userId, farmId) => {
  const farmerId = await getFarmerId(userId);

  const farm = await Farm.findOne({ _id: farmId,farmer: farmerId,isActive: true,});

  if (!farm) {
    throw new ApiError(404, "Farm not found");
  }

  const coordinates = farm.location?.coordinates;

  if (typeof coordinates?.latitude !== "number" ||
    typeof coordinates?.longitude !== "number"
  ) {
    throw new ApiError(400,"Farm coordinates are missing. Please update your farm location.");
  }
  return farm;
};

const fetchWeatherData = async (latitude, longitude) => {
  try {
    const response = await axios.get(WEATHER_API_URL, {
      params: {latitude,longitude,

        current: [
          "temperature_2m",
          "relative_humidity_2m",
          "apparent_temperature",
          "precipitation",
          "weather_code",
          "wind_speed_10m",
        ].join(","),

        daily: [
          "weather_code",
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_sum",
          "precipitation_probability_max",
        ].join(","),

        forecast_days: 7,
        timezone: "auto",
      },
      timeout: 10000,
    });

    return response.data;
} catch (error) {
  console.error("WEATHER PROVIDER ERROR:", {
    message: error.message,
    code: error.code,
    status: error.response?.status,
    response: error.response?.data,
    url: error.config?.url,
  });

  if (error.response) {
    throw new ApiError(502, "Weather provider returned an error");
  }

  if (error.code === "ECONNABORTED") {
    throw new ApiError(504, "Weather provider request timed out");
  }

  throw new ApiError(503, "Weather service is currently unavailable");
}
};

const saveCurrentWeather = async (farmerId,farm,current,timezoneOffset) => {
  const weatherDate = convertLocalTimeToUTC(current.time,timezoneOffset );

  await Weather.findOneAndUpdate(
    {
      farm: farm._id,
      weatherDate,
      dataType: "current",
    },
    {
      $set: {farmer: farmerId,farm: farm._id,


        location: {
          latitude: farm.location.coordinates.latitude,
          longitude: farm.location.coordinates.longitude,
        },

        weatherDate,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        rainfall: current.precipitation,
        windSpeed: current.wind_speed_10m,
        weatherCode: current.weather_code,

        weatherDescription: getWeatherDescription(
          current.weather_code
        ),

        dataType: "current",
        dataSource: "open-meteo",
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );
};

const saveWeatherForecast = async (farmerId,farm,daily,timezoneOffset) => {
  const operations = daily.time.map((date, index) => {
    const weatherDate = convertLocalTimeToUTC(
      `${date}T00:00`,
      timezoneOffset
    );

    const weatherCode = daily.weather_code[index];

    return {
      updateOne: {
        filter: {farm: farm._id,weatherDate,dataType: "forecast",},

        update: {
          $set: {farmer: farmerId,farm: farm._id,

            location: {
              latitude: farm.location.coordinates.latitude,
              longitude: farm.location.coordinates.longitude,
            },

            weatherDate,

            temperature: daily.temperature_2m_max[index],
            rainfall: daily.precipitation_sum[index],

            precipitationProbability:
              daily.precipitation_probability_max[index],

            weatherCode,

            weatherDescription:
              getWeatherDescription(weatherCode),

            dataType: "forecast",
            dataSource: "open-meteo",
          },
        },

        upsert: true,
      },
    };
  });

  if (operations.length > 0) {
    await Weather.bulkWrite(operations);
  }
};

export const getCurrentWeather = async (userId, farmId) => {
  const farm = await getFarmWithOwnership(userId, farmId);
  const farmerId = await getFarmerId(userId);
  const { latitude, longitude} = farm.location.coordinates;
  const weatherData = await fetchWeatherData(latitude, longitude);
  const current = weatherData.current;

  if (!current) {
    throw new ApiError(502, "Current weather data is unavailable");
  }

  await saveCurrentWeather(farmerId,farm,current, weatherData.utc_offset_seconds
  );

  return {
    farmId: farm._id,
    farmName: farm.farmName,

    location: {latitude,longitude,},

    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    rainfall: current.precipitation,
    windSpeed: current.wind_speed_10m,

    weatherCode: current.weather_code,

    weatherDescription: getWeatherDescription(
      current.weather_code
    ),

    severity: getWeatherSeverity(current.weather_code),

    weatherDate: current.time,
    timezone: weatherData.timezone,
  };
};

export const getWeatherForecast = async (userId, farmId) => {
  const farm = await getFarmWithOwnership(userId, farmId);

  const farmerId = await getFarmerId(userId);
  const {latitude, longitude} = farm.location.coordinates;

  const weatherData = await fetchWeatherData(latitude, longitude);

  if (!weatherData.daily) {
    throw new ApiError(502, "Weather forecast is unavailable");
  }

  const daily = weatherData.daily;

  await saveWeatherForecast(farmerId,farm,daily,weatherData.utc_offset_seconds);

  const forecast = daily.time.map((date, index) => ({
    date,

    temperatureMax: daily.temperature_2m_max[index],
    temperatureMin: daily.temperature_2m_min[index],

    rainfall: daily.precipitation_sum[index],

    precipitationProbability:
      daily.precipitation_probability_max[index],

    weatherCode: daily.weather_code[index],

    weatherDescription: getWeatherDescription(
      daily.weather_code[index]
    ),

    severity: getWeatherSeverity(
      daily.weather_code[index]
    ),
  }));

  return {
    farmId: farm._id,
    farmName: farm.farmName,
    timezone: weatherData.timezone,
    forecast,
  };
};

export const getWeatherAlerts = async (userId, farmId) => {
  const farm = await getFarmWithOwnership(userId, farmId);

  const {latitude, longitude} = farm.location.coordinates;
  const weatherData = await fetchWeatherData(latitude, longitude);
  if (!weatherData.daily) {
    throw new ApiError(502, "Weather forecast is unavailable");
  }

  const alerts = generateWeatherAlerts(weatherData.daily);

  return {
    farmId: farm._id,
    farmName: farm.farmName,
    timezone: weatherData.timezone,
    totalAlerts: alerts.length,
    alerts,
  };
};

export const getWeatherHistory = async (userId,farmId,query) => {

  const farm = await getFarmWithOwnership(userId, farmId);

  const startDate = new Date(`${query.startDate}T00:00:00.000Z`);
  const endDate = new Date(`${query.endDate}T23:59:59.999Z`);


  const filter = {farmer: farm.farmer,farm: farm._id,
    weatherDate: {$gte: startDate,$lte: endDate,},
  };

  if (query.dataType) {
    filter.dataType = query.dataType;
  }


  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;

  const [records, totalRecords] = await Promise.all([
    Weather.find(filter)
      .sort({ weatherDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Weather.countDocuments(filter),
  ]);


  return {
    farmId: farm._id,
    farmName: farm.farmName,

    history: records,

    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalRecords / limit),
      totalRecords,
      limit,
      hasNextPage: page < Math.ceil(totalRecords / limit),
      hasPreviousPage: page > 1,
    },
  };
};
