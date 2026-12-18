const mongoose = require('mongoose');

const cropDiagnosisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cropName: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '' },
    symptomsDescription: { type: String, trim: true, default: '' },
    result: {
      cropName: String,
      possibleDisease: String,
      diseaseIdentification: String,
      confidenceLevel: String,
      visibleSymptoms: [String],
      possibleCauses: [String],
      environmentalConditions: [String],
      recommendedTreatment: [String],
      preventionMethods: [String],
      organicTreatmentOptions: [String],
      chemicalTreatmentGuidance: String,
      whenToContactExpert: String,
      imageUnclear: { type: Boolean, default: false },
      disclaimer: String,
    },
    source: { type: String, default: 'gemini_ai' },
    isSaved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

cropDiagnosisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CropDiagnosis', cropDiagnosisSchema);
