const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect, authorizeRoles('admin'));

router.get('/stats', adminController.getAdminDashboardStats);
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/toggle-active', adminController.toggleUserActiveStatus);

router.get('/products', adminController.getAllProductsAdmin);
router.put('/products/:id/toggle-remove', adminController.toggleRemoveProduct);

router.post('/categories', adminController.createCategory);
router.put('/categories/:id/toggle', adminController.toggleCategory);

router.get('/orders', adminController.getAllOrdersAdmin);
router.get('/payments', adminController.getAllPaymentsAdmin);
router.get('/lands', adminController.getAllLandAndLeasesAdmin);

router.get('/complaints', adminController.getAllComplaintsAdmin);
router.put('/complaints/:id', adminController.respondToComplaint);

router.post('/market-prices', adminController.addMarketPriceAdmin);
router.post('/announcements', adminController.publishAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

module.exports = router;
