const mongoose = require('mongoose');

const animalDiagnosisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    animalType: {
      type: String,
      required: true,
      enum: ['Cow', 'Buffalo', 'Goat', 'Sheep', 'Poultry', 'Other'],
    },
    animalAge: { type: String, trim: true, default: '' },
    animalBreed: { type: String, trim: true, default: '' },
    imageUrl: { type: String, default: '' },
    symptomsDescription: { type: String, required: true, trim: true },
    symptomDuration: { type: String, trim: true, default: '' },
    result: {
      possibleHealthProblem: String,
      observedSymptoms: [String],
      possibleCauses: [String],
      possibleDisease: String,
      preventiveMeasures: [String],
      basicCareRecommendations: [String],
      recommendedNextSteps: [String],
      veterinaryConsultationAdvice: String,
      isEmergency: { type: Boolean, default: false },
      emergencyWarning: String,
      disclaimer: String,
    },
    source: { type: String, default: 'gemini_ai' },
    isSaved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

animalDiagnosisSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('AnimalDiagnosis', animalDiagnosisSchema);
