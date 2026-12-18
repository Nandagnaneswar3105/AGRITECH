const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema(
  {
    cropName: { type: String, required: true, trim: true },
    variety: { type: String, trim: true, default: 'FAQ' },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    marketName: { type: String, required: true, trim: true },
    minPrice: { type: Number, required: true },
    maxPrice: { type: Number, required: true },
    modalPrice: { type: Number, required: true },
    averagePrice: { type: Number, required: true },
    previousPrice: { type: Number, required: true },
    unit: { type: String, default: 'INR / Quintal' },
    priceDate: { type: Date, default: Date.now },
    historicalTrend: [
      {
        date: String,
        modalPrice: Number,
      },
    ],
    source: { type: String, default: 'Agmarknet / e-NAM Sample Reference Dataset' },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

marketPriceSchema.index({ cropName: 1, state: 1, district: 1, marketName: 1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
