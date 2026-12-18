const { fetchMarketPrices, getRiskAndMarketForecast } = require('../services/marketService');
const AgriculturalAnnouncement = require('../models/AgriculturalAnnouncement');
const MarketPrice = require('../models/MarketPrice');

exports.getMarketPrices = async (req, res, next) => {
  try {
    const { cropName, state, district, marketName, page, limit } = req.query;
    const data = await fetchMarketPrices({ cropName, state, district, marketName, page, limit });
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
};

exports.getMarketComparison = async (req, res, next) => {
  try {
    const { cropName } = req.query;
    const match = cropName ? { cropName: new RegExp(cropName, 'i') } : {};
    const prices = await MarketPrice.find(match).sort({ modalPrice: -1 });
    res.json({ success: true, prices });
  } catch (error) {
    next(error);
  }
};

exports.getRiskPrediction = async (req, res, next) => {
  try {
    const { cropName, state } = req.query;
    const prediction = await getRiskAndMarketForecast({ cropName, state });
    res.json({ success: true, prediction });
  } catch (error) {
    next(error);
  }
};

exports.getPublicAnnouncements = async (req, res, next) => {
  try {
    const announcements = await AgriculturalAnnouncement.find({ isActive: true })
      .populate('publishedBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, announcements });
  } catch (error) {
    next(error);
  }
};
