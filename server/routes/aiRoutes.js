const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post(
  '/crop-disease',
  optionalAuth,
  upload.single('cropImage'),
  aiController.detectCropDisease
);
router.get('/crop-disease/history', protect, aiController.getCropDiagnosisHistory);

router.post(
  '/animal-health',
  optionalAuth,
  upload.single('animalImage'),
  aiController.assistAnimalHealth
);
router.get('/animal-health/history', protect, aiController.getAnimalDiagnosisHistory);

router.post('/crop-recommendations', optionalAuth, aiController.recommendCrops);
router.get('/crop-recommendations/history', protect, aiController.getCropRecommendationHistory);

router.post('/chat', optionalAuth, aiController.agriChatbot);

module.exports = router;
