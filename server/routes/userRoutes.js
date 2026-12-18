const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.put('/profile', protect, upload.single('profileImage'), userController.updateProfile);
router.put('/change-password', protect, userController.changePassword);
router.get('/wishlist', protect, userController.getWishlist);
router.post('/wishlist/:productId', protect, userController.toggleWishlist);
router.get('/farmer/:id', userController.getFarmerPublicProfile);

router.get('/notifications', protect, userController.getNotifications);
router.put('/notifications/read-all', protect, userController.markAllNotificationsRead);
router.put('/notifications/:id/read', protect, userController.markNotificationRead);

module.exports = router;
