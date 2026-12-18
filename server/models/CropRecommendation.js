const mongoose = require('mongoose');

const cropRecommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    inputs: {
      state: { type: String, required: true },
      district: { type: String, required: true },
      season: { type: String, enum: ['Kharif', 'Rabi', 'Zaid'], required: true },
      soilType: { type: String, required: true },
      soilPh: { type: Number },
      temperature: { type: Number },
      rainfall: { type: Number },
      waterAvailability: { type: String },
      landArea: { type: Number },
      irrigationFacilities: { type: String },
    },
    recommendations: [
      {
        cropName: String,
        suitablePlantingSeason: String,
        expectedGrowingDuration: String,
        waterRequirements: String,
        soilRequirements: String,
        fertilizerConsiderations: String,
        estimatedProductionRange: String,
        potentialMarketDemand: String,
        estimatedCost: String,
        potentialSellingPrice: String,
        majorRisks: [String],
      },
    ],
    disclaimer: String,
    source: { type: String, default: 'ai_agronomy_engine' },
  },
  { timestamps: true }
);

cropRecommendationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CropRecommendation', cropRecommendationSchema);
