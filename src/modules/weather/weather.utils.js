
const weatherCodeMap = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",

  45: "Fog",
  48: "Depositing rime fog",

  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",

  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",

  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",

  66: "Light freezing rain",
  67: "Heavy freezing rain",

  71: "Slight snowfall",
  73: "Moderate snowfall",
  75: "Heavy snowfall",
  77: "Snow grains",

  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",

  85: "Slight snow showers",
  86: "Heavy snow showers",

  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};
export const getWeatherDescription = (weatherCode) => {
  return weatherCodeMap[weatherCode] || "Unknown weather condition";
};

export const getWeatherSeverity = (weatherCode) => {
  if ([95, 96, 99, 82, 65, 67, 86].includes(weatherCode)) {
    return "severe";
  }

  if ([63, 73, 81, 80, 85, 55, 57].includes(weatherCode)) {
    return "moderate";
  }

  return "normal";
};

export const generateWeatherAlerts = (daily) => {
  const alerts = [];

  if (!daily?.time) {
    return alerts;
  }

  daily.time.forEach((date, index) => {
    const maxTemp = daily.temperature_2m_max[index];
    const minTemp = daily.temperature_2m_min[index];
    const rainfall = daily.precipitation_sum[index];
    const rainProbability =
      daily.precipitation_probability_max[index];
    const weatherCode = daily.weather_code[index];

    if (rainfall >= 20 && rainProbability >= 70) {
      alerts.push({
        type: "heavy_rainfall",
        severity: "high",
        date,
        title: "Heavy Rainfall Alert",
        message: `Rainfall of ${rainfall} mm is forecast with ${rainProbability}% probability. Check field drainage.`,
      });
    }

    if (maxTemp >= 40) {
      alerts.push({
        type: "extreme_heat",
        severity: "high",
        date,
        title: "Extreme Heat Alert",
        message: `Maximum temperature may reach ${maxTemp}°C. Monitor crop water requirements.`,
      });
    }

    if (minTemp <= 5) {
      alerts.push({
        type: "cold_weather",
        severity: "moderate",
        date,
        title: "Cold Weather Alert",
        message: `Minimum temperature may fall to ${minTemp}°C. Monitor sensitive crops.`,
      });
    }

    if ([95, 96, 99].includes(weatherCode)) {
      alerts.push({
        type: "thunderstorm",
        severity: "high",
        date,
        title: "Thunderstorm Alert",
        message: "Thunderstorm conditions are forecast. Take appropriate precautions.",
      });
    }

    if (weatherCode === 82 || weatherCode === 65) {
      alerts.push({
        type: "heavy_rain",
        severity: "high",
        date,
        title: "Heavy Rain Warning",
        message: "Heavy rain conditions are forecast. Monitor drainage and field conditions.",
      });
    }

    if (daily.wind_speed_10m_max?.[index] >= 50) {
      alerts.push({
        type: "high_wind",
        severity: "high",
        date,
        title: "High Wind Alert",
        message: "Strong winds are forecast. Check crop support and vulnerable structures.",
      });
    }
  });

  return alerts;
};
