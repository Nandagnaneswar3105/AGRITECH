const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');

router.get('/prices', marketController.getMarketPrices);
router.get('/comparison', marketController.getMarketComparison);
router.get('/risk-prediction', marketController.getRiskPrediction);
router.get('/announcements', marketController.getPublicAnnouncements);

module.exports = router;
