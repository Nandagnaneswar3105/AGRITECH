const { getWeatherByLocation } = require('../services/weatherService');

exports.getWeather = async (req, res, next) => {
  try {
    const { state = 'Telangana', district = 'Hyderabad', village = '' } = req.query;
    const weather = await getWeatherByLocation({ state, district, village });
    res.json({ success: true, weather });
  } catch (error) {
    next(error);
  }
};
