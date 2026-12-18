const axios = require('axios');
const env = require('../config/environment');
const MarketPrice = require('../models/MarketPrice');
const AgriculturalAnnouncement = require('../models/AgriculturalAnnouncement');

const fetchMarketPrices = async ({ cropName, state, district, marketName, page = 1, limit = 20 }) => {
  let liveMeta = {
    liveApiAvailable: false,
    sourceNote: 'Sample Reference Dataset (Configure AGMARKNET_API_KEY in server/.env for live data.gov.in mandi feeds)',
  };

  // Attempt live Agmarknet fetch from data.gov.in if configured
  if (env.AGMARKNET_API_KEY) {
    try {
      const filters = {};
      if (cropName) filters['filters[commodity]'] = cropName;
      if (state) filters['filters[state]'] = state;
      if (district) filters['filters[district]'] = district;
      if (marketName) filters['filters[market]'] = marketName;

      const resp = await axios.get('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070', {
        params: {
          'api-key': env.AGMARKNET_API_KEY,
          format: 'json',
          limit: 50,
          ...filters,
        },
        timeout: 10000,
      });

      const records = resp.data?.records || [];
      if (records.length > 0) {
        const mapped = records.map((r) => {
          const minPrice = Number(r.min_price) || 0;
          const maxPrice = Number(r.max_price) || 0;
          const modalPrice = Number(r.modal_price) || Math.round((minPrice + maxPrice) / 2);
          return {
            _id: `${r.state}_${r.district}_${r.market}_${r.commodity}_${r.arrival_date}`,
            cropName: r.commodity,
            variety: r.variety || 'FAQ',
            state: r.state,
            district: r.district,
            marketName: r.market,
            minPrice,
            maxPrice,
            modalPrice,
            averagePrice: Math.round((minPrice + maxPrice + modalPrice) / 3),
            previousPrice: modalPrice,
            unit: 'INR / Quintal',
            priceDate: r.arrival_date || new Date(),
            historicalTrend: [
              { date: 'Current', modalPrice },
            ],
            source: 'Agmarknet / data.gov.in Live Feed',
            isDemoData: false,
            updatedAt: new Date(),
          };
        });

        return {
          prices: mapped,
          total: mapped.length,
          liveMeta: {
            liveApiAvailable: true,
            sourceNote: 'Live Agmarknet Feed (data.gov.in)',
          },
        };
      }
    } catch (error) {
      console.warn('Agmarknet live fetch failed, falling back to stored reference dataset:', error.message);
      liveMeta.sourceNote =
        'Live Agmarknet API temporarily unavailable; displaying labelled sample reference data.';
    }
  }

  const query = {};
  if (cropName) query.cropName = new RegExp(cropName, 'i');
  if (state) query.state = new RegExp(state, 'i');
  if (district) query.district = new RegExp(district, 'i');
  if (marketName) query.marketName = new RegExp(marketName, 'i');

  const skip = (Number(page) - 1) * Number(limit);
  const [prices, total] = await Promise.all([
    MarketPrice.find(query).sort({ updatedAt: -1, cropName: 1 }).skip(skip).limit(Number(limit)),
    MarketPrice.countDocuments(query),
  ]);

  return { prices, total, liveMeta };
};

const getRiskAndMarketForecast = async ({ cropName = 'Tomato', state = '' }) => {
  const query = { cropName: new RegExp(cropName, 'i') };
  if (state) query.state = new RegExp(state, 'i');

  const [marketDocs, announcements] = await Promise.all([
    MarketPrice.find(query).limit(10),
    AgriculturalAnnouncement.find({ isActive: true }).sort({ createdAt: -1 }).limit(5),
  ]);

  let avgModal = 0;
  let avgPrev = 0;
  if (marketDocs.length > 0) {
    avgModal = Math.round(marketDocs.reduce((s, d) => s + d.modalPrice, 0) / marketDocs.length);
    avgPrev = Math.round(marketDocs.reduce((s, d) => s + d.previousPrice, 0) / marketDocs.length);
  }

  const pctChange = avgPrev > 0 ? (((avgModal - avgPrev) / avgPrev) * 100).toFixed(1) : '0.0';
  const trendDirection = Number(pctChange) > 2 ? 'Upward' : Number(pctChange) < -2 ? 'Downward' : 'Stable';

  return {
    cropName,
    state: state || 'All Monitored Regions',
    isEstimate: true,
    uncertaintyNote:
      'All trend projections are statistical estimates derived from stored reference market records and seasonal factors—never guaranteed future prices.',
    dataSources: [
      marketDocs.length > 0
        ? marketDocs[0].source
        : 'No matching historical records in database',
      'Platform Agricultural Announcements & Weather Risk Factors',
    ],
    priceTrend: {
      currentAverageModal: avgModal || null,
      previousAverageModal: avgPrev || null,
      recentChangePercent: Number(pctChange),
      direction: trendDirection,
      projectedBand: avgModal
        ? `Estimated ±8% to ±12% band around ₹${avgModal}/quintal depending on arrival volume & transport`
        : 'Insufficient historical data for quantitative band',
    },
    demandTrend:
      trendDirection === 'Upward'
        ? 'Estimated steady-to-strong wholesale buyer demand relative to recent arrivals.'
        : 'Balanced regional supply and demand; monitor nearby mandis for better realization.',
    productionRisks: [
      'Unseasonal rainfall or heatwaves during flowering/harvesting stages',
      'Localized pest outbreaks and post-harvest cold-chain/transport delays',
    ],
    weatherRisks: [
      'Sudden monsoon variability or prolonged dry spells',
      'High humidity impacting perishable storage life during transit',
    ],
    policyAnnouncements: announcements.map((a) => ({
      title: a.title,
      category: a.category,
      content: a.content,
      publishedAt: a.createdAt,
    })),
    riskManagementStrategies: [
      'Compare modal prices across at least 3 nearby mandis before dispatching produce.',
      'Stagger harvesting where possible or use Farmer Producer Organization (FPO) aggregation to reduce logistics costs.',
      'Verify PMFBY crop insurance coverage before peak weather risk windows.',
      'Use AgriTech Daily/Weekly Deals for fast direct clearance of perishable surplus.',
    ],
  };
};

module.exports = {
  fetchMarketPrices,
  getRiskAndMarketForecast,
};
