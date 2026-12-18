const mongoose = require('mongoose');

const weatherRecordSchema = new mongoose.Schema(
  {
    locationKey: { type: String, required: true, unique: true },
    village: { type: String, default: '' },
    district: { type: String, required: true },
    state: { type: String, required: true },
    current: {
      temperature: Number,
      minTemp: Number,
      maxTemp: Number,
      humidity: Number,
      rainfall: Number,
      windSpeed: Number,
      condition: String,
      description: String,
    },
    forecast: [
      {
        date: String,
        day: String,
        minTemp: Number,
        maxTemp: Number,
        humidity: Number,
        rainfallMm: Number,
        windSpeed: Number,
        condition: String,
      },
    ],
    alerts: [
      {
        type: { type: String },
        severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Severe'] },
        message: String,
      },
    ],
    agriculturalRecommendations: [String],
    climateRisk: {
      historicalRainfallTrend: [{ month: String, avgMm: Number, currentYearMm: Number }],
      temperatureTrend: [{ month: String, avgTemp: Number }],
      droughtRisk: String,
      floodRisk: String,
      seasonalPattern: String,
    },
    source: { type: String, default: 'OpenWeatherMap / Sample Reference' },
    isDemoData: { type: Boolean, default: false },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeatherRecord', weatherRecordSchema);
