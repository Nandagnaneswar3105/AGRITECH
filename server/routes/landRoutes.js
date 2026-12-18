const express = require('express');
const router = express.Router();
const landController = require('../controllers/landController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', landController.getLandListings);
router.get('/my-listings', protect, authorizeRoles('landowner', 'admin'), landController.getMyLandListings);
router.post(
  '/',
  protect,
  authorizeRoles('landowner', 'admin'),
  upload.array('images', 5),
  landController.createLandListing
);
router.put(
  '/:id',
  protect,
  authorizeRoles('landowner', 'admin'),
  landController.updateLandListing
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('landowner', 'admin'),
  landController.deleteLandListing
);

router.post('/lease-requests', protect, authorizeRoles('farmer', 'admin'), landController.submitLeaseRequest);
router.get('/lease-requests/mine', protect, landController.getMyLeaseRequests);
router.put(
  '/lease-requests/:id/status',
  protect,
  authorizeRoles('landowner', 'admin'),
  landController.updateLeaseRequestStatus
);

module.exports = router;
