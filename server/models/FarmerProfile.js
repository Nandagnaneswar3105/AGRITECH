const mongoose = require('mongoose');

const farmerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    farmerId: { type: String, trim: true, default: '' },
    farmName: { type: String, required: [true, 'Farm name is required'], trim: true },
    farmingExperience: { type: Number, required: true, min: 0 },
    landArea: { type: Number, required: true, min: 0 },
    mainCrops: [{ type: String, trim: true }],
    farmingType: {
      type: String,
      enum: ['Organic', 'Conventional', 'Mixed', 'Natural Farming', 'Hydroponic'],
      default: 'Mixed',
    },
    whatsappConsent: { type: Boolean, default: true },
    bio: { type: String, trim: true, default: '' },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

farmerProfileSchema.index({ farmingType: 1 });

module.exports = mongoose.model('FarmerProfile', farmerProfileSchema);
