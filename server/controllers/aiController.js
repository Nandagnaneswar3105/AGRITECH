const CropDiagnosis = require('../models/CropDiagnosis');
const AnimalDiagnosis = require('../models/AnimalDiagnosis');
const CropRecommendation = require('../models/CropRecommendation');
const { uploadImage } = require('../config/cloudinary');
const {
  analyzeCropDisease,
  analyzeAnimalHealth,
  generateCropRecommendations,
  chatWithAgriAssistant,
} = require('../services/aiService');

exports.detectCropDisease = async (req, res, next) => {
  try {
    const { cropName, symptomsDescription } = req.body;
    if (!cropName) {
      return res.status(400).json({ success: false, message: 'Please select or enter a crop name' });
    }

    let imageUrl = '';
    let localFilePath = '';
    if (req.file) {
      localFilePath = req.file.path;
      const up = await uploadImage(req.file.path, 'agritech/crop-diagnosis');
      imageUrl = up?.url || '';
    }

    const analysis = await analyzeCropDisease({
      cropName,
      symptomsDescription,
      imagePath: localFilePath,
    });

    const record = await CropDiagnosis.create({
      user: req.user?._id,
      cropName,
      imageUrl,
      symptomsDescription: symptomsDescription || '',
      result: analysis.result,
      source: analysis.source,
    });

    res.json({
      success: true,
      isLiveAI: analysis.isLiveAI,
      diagnosis: record,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCropDiagnosisHistory = async (req, res, next) => {
  try {
    const history = await CropDiagnosis.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

exports.assistAnimalHealth = async (req, res, next) => {
  try {
    const { animalType, animalAge, animalBreed, symptomsDescription, symptomDuration } = req.body;
    if (!animalType || !symptomsDescription) {
      return res.status(400).json({
        success: false,
        message: 'Animal type and symptoms description are required',
      });
    }

    let imageUrl = '';
    let localFilePath = '';
    if (req.file) {
      localFilePath = req.file.path;
      const up = await uploadImage(req.file.path, 'agritech/animal-diagnosis');
      imageUrl = up?.url || '';
    }

    const analysis = await analyzeAnimalHealth({
      animalType,
      animalAge,
      animalBreed,
      symptomsDescription,
      symptomDuration,
      imagePath: localFilePath,
    });

    const record = await AnimalDiagnosis.create({
      user: req.user?._id,
      animalType,
      animalAge: animalAge || '',
      animalBreed: animalBreed || '',
      imageUrl,
      symptomsDescription,
      symptomDuration: symptomDuration || '',
      result: analysis.result,
      source: analysis.source,
    });

    res.json({
      success: true,
      isLiveAI: analysis.isLiveAI,
      diagnosis: record,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAnimalDiagnosisHistory = async (req, res, next) => {
  try {
    const history = await AnimalDiagnosis.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

exports.recommendCrops = async (req, res, next) => {
  try {
    const inputs = {
      state: req.body.state || 'Telangana',
      district: req.body.district || 'Hyderabad',
      season: req.body.season || 'Kharif',
      soilType: req.body.soilType || 'Red Soil',
      soilPh: req.body.soilPh ? Number(req.body.soilPh) : undefined,
      temperature: req.body.temperature ? Number(req.body.temperature) : undefined,
      rainfall: req.body.rainfall ? Number(req.body.rainfall) : undefined,
      waterAvailability: req.body.waterAvailability || 'Moderate',
      landArea: req.body.landArea ? Number(req.body.landArea) : 2,
      irrigationFacilities: req.body.irrigationFacilities || 'Borewell / Drip',
    };

    const output = await generateCropRecommendations(inputs);

    const record = await CropRecommendation.create({
      user: req.user?._id,
      inputs,
      recommendations: output.recommendations,
      disclaimer: output.disclaimer,
      source: output.source,
    });

    res.json({
      success: true,
      isLiveAI: output.isLiveAI,
      recommendation: record,
    });
  } catch (error) {
    next(error);
  }
};

exports.getCropRecommendationHistory = async (req, res, next) => {
  try {
    const history = await CropRecommendation.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

exports.agriChatbot = async (req, res, next) => {
  try {
    const { message, history = [], language = 'en' } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }
    const response = await chatWithAgriAssistant({ message, history, language });
    res.json({ success: true, ...response });
  } catch (error) {
    next(error);
  }
};
