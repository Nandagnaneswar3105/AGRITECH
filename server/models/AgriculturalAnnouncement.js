const mongoose = require('mongoose');

const agriculturalAnnouncementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['MSP Update', 'Weather Advisory', 'Subsidy & Scheme', 'Market Alert', 'Pest Alert', 'General'],
      default: 'General',
    },
    targetStates: [{ type: String }],
    targetCrops: [{ type: String }],
    priority: {
      type: String,
      enum: ['Normal', 'Important', 'Urgent'],
      default: 'Normal',
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

agriculturalAnnouncementSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('AgriculturalAnnouncement', agriculturalAnnouncementSchema);
