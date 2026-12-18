const axios = require('axios');
const env = require('../config/environment');
const WeatherRecord = require('../models/WeatherRecord');

const buildAlertsAndRecommendations = (current, forecast) => {
  const alerts = [];
  const recommendations = [];

  if (current.rainfall >= 30 || forecast.some((d) => d.rainfallMm >= 35)) {
    alerts.push({
      type: 'Heavy Rainfall',
      severity: 'High',
      message: 'Heavy rainfall expected (>=30mm). Clear field drainage channels immediately.',
    });
    recommendations.push('Postpone pesticide and foliar fertilizer spraying until rain subsides.');
    recommendations.push('Delay irrigation and ensure bunds/drainage outlets are open to prevent waterlogging.');
  }

  if (current.maxTemp >= 40 || forecast.some((d) => d.maxTemp >= 41)) {
    alerts.push({
      type: 'Extreme Heat',
      severity: 'High',
      message: 'Extreme heat alert (>=40°C). High evapotranspiration risk for standing crops.',
    });
    recommendations.push('Schedule light irrigation during early morning or late evening to reduce heat stress.');
    recommendations.push('Apply organic mulching around vegetable/fruit root zones to conserve soil moisture.');
  }

  if (current.minTemp <= 8) {
    alerts.push({
      type: 'Cold Conditions',
      severity: 'Moderate',
      message: 'Low night temperature alert (<=8°C). Sensitive horticulture crops may experience chill injury.',
    });
    recommendations.push('Consider light evening irrigation or protective covers for tender vegetable nurseries.');
  }

  if (current.windSpeed >= 25 || forecast.some((d) => d.windSpeed >= 28)) {
    alerts.push({
      type: 'Strong Winds',
      severity: 'Moderate',
      message: 'Strong wind speed detected (>=25 km/h). Spray drift and lodging risk.',
    });
    recommendations.push('Postpone chemical or organic spraying due to high wind drift risk.');
    recommendations.push('Provide staking/support for tall crops like banana, papaya, and staked tomatoes.');
  }

  if (current.humidity >= 80 && current.rainfall < 5) {
    alerts.push({
      type: 'Possible Crop Damage',
      severity: 'Low',
      message: 'High humidity (>80%) increases fungal blight and mildew susceptibility.',
    });
    recommendations.push('Monitor lower leaves closely for fungal spots and maintain field air circulation.');
  }

  if (current.rainfall === 0 && current.humidity < 35 && current.maxTemp >= 35) {
    alerts.push({
      type: 'Drought Conditions',
      severity: 'Moderate',
      message: 'Dry air and low moisture conditions detected.',
    });
    recommendations.push('Plan supplemental drip or sprinkler irrigation based on crop growth stage.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Weather conditions appear stable for routine field operations and scheduled harvesting.');
    recommendations.push('Ideal window for early-morning spraying or soil nutrient top-dressing if needed.');
  }

  return { alerts, recommendations };
};

const getHistoricalClimateContext = (state) => ({
  historicalRainfallTrend: [
    { month: 'Jun', avgMm: 112, currentYearMm: 105 },
    { month: 'Jul', avgMm: 195, currentYearMm: 210 },
    { month: 'Aug', avgMm: 180, currentYearMm: 168 },
    { month: 'Sep', avgMm: 145, currentYearMm: 152 },
    { month: 'Oct', avgMm: 88, currentYearMm: 74 },
    { month: 'Nov', avgMm: 28, currentYearMm: 22 },
  ],
  temperatureTrend: [
    { month: 'Jun', avgTemp: 33 },
    { month: 'Jul', avgTemp: 29 },
    { month: 'Aug', avgTemp: 28 },
    { month: 'Sep', avgTemp: 29 },
    { month: 'Oct', avgTemp: 28 },
    { month: 'Nov', avgTemp: 25 },
  ],
  droughtRisk: 'Moderate (Monitor monsoon distribution closely)',
  floodRisk: 'Low to Moderate in low-lying river basins during peak monsoon',
  seasonalPattern: `Historical reference pattern for ${state}: Southwest monsoon (June–September) provides ~75% of annual rainfall. Note: Short-term 7-day forecasts are distinct from long-term seasonal climate patterns.`,
});

const getWeatherByLocation = async ({ state = 'Telangana', district = 'Hyderabad', village = '' }) => {
  const queryCity = village ? `${village},${district},${state},IN` : `${district},${state},IN`;
  const locationKey = `${state}_${district}_${village}`.toLowerCase().replace(/\s+/g, '_');

  if (env.OPENWEATHER_API_KEY) {
    try {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get('https://api.openweathermap.org/data/2.5/weather', {
          params: { q: queryCity, appid: env.OPENWEATHER_API_KEY, units: 'metric' },
          timeout: 10000,
        }),
        axios.get('https://api.openweathermap.org/data/2.5/forecast', {
          params: { q: queryCity, appid: env.OPENWEATHER_API_KEY, units: 'metric' },
          timeout: 10000,
        }),
      ]);

      const c = currentRes.data;
      const current = {
        temperature: Math.round(c.main.temp),
        minTemp: Math.round(c.main.temp_min),
        maxTemp: Math.round(c.main.temp_max),
        humidity: c.main.humidity,
        rainfall: c.rain?.['1h'] || c.rain?.['3h'] || 0,
        windSpeed: Math.round((c.wind?.speed || 0) * 3.6),
        condition: c.weather?.[0]?.main || 'Clear',
        description: c.weather?.[0]?.description || 'Clear sky',
      };

      const dailyMap = new Map();
      (forecastRes.data.list || []).forEach((entry) => {
        const dateStr = entry.dt_txt.split(' ')[0];
        const prev = dailyMap.get(dateStr) || {
          date: dateStr,
          day: new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'short' }),
          minTemp: entry.main.temp_min,
          maxTemp: entry.main.temp_max,
          humidity: entry.main.humidity,
          rainfallMm: 0,
          windSpeed: Math.round((entry.wind?.speed || 0) * 3.6),
          condition: entry.weather?.[0]?.main || 'Clear',
        };
        prev.minTemp = Math.round(Math.min(prev.minTemp, entry.main.temp_min));
        prev.maxTemp = Math.round(Math.max(prev.maxTemp, entry.main.temp_max));
        prev.rainfallMm = Number((prev.rainfallMm + (entry.rain?.['3h'] || 0)).toFixed(1));
        dailyMap.set(dateStr, prev);
      });

      const forecast = Array.from(dailyMap.values()).slice(0, 7);
      const { alerts, recommendations } = buildAlertsAndRecommendations(current, forecast);

      const record = await WeatherRecord.findOneAndUpdate(
        { locationKey },
        {
          locationKey,
          village,
          district,
          state,
          current,
          forecast,
          alerts,
          agriculturalRecommendations: recommendations,
          climateRisk: getHistoricalClimateContext(state),
          source: 'OpenWeatherMap Live API',
          isDemoData: false,
          fetchedAt: new Date(),
        },
        { upsert: true, new: true }
      );

      return record;
    } catch (error) {
      console.warn('OpenWeather API unavailable, using clearly labelled sample data:', error.message);
    }
  }

  // Clearly labelled sample/demo data when OpenWeather API is unconfigured or unreachable
  const current = {
    temperature: 29,
    minTemp: 22,
    maxTemp: 33,
    humidity: 64,
    rainfall: 2.4,
    windSpeed: 14,
    condition: 'Partly Cloudy',
    description: 'Sample reference conditions (Live OpenWeather API unavailable)',
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const forecast = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const sampleRains = [2, 0, 12, 34, 8, 0, 0];
    const sampleConditions = ['Partly Cloudy', 'Clear', 'Light Rain', 'Heavy Rain', 'Cloudy', 'Sunny', 'Clear'];
    return {
      date: d.toISOString().split('T')[0],
      day: days[d.getDay()],
      minTemp: 21 + (i % 3),
      maxTemp: 31 + (i % 4),
      humidity: 55 + ((i * 5) % 30),
      rainfallMm: sampleRains[i],
      windSpeed: 11 + (i % 6) * 3,
      condition: sampleConditions[i],
    };
  });

  const { alerts, recommendations } = buildAlertsAndRecommendations(current, forecast);

  return {
    locationKey,
    village,
    district,
    state,
    current,
    forecast,
    alerts,
    agriculturalRecommendations: recommendations,
    climateRisk: getHistoricalClimateContext(state),
    source: 'Sample Reference Weather Data (Live OpenWeather API currently unavailable / key not configured)',
    isDemoData: true,
    fetchedAt: new Date(),
  };
};

module.exports = { getWeatherByLocation };
