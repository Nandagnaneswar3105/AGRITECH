const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', protect, orderController.placeOrder);
router.get('/my-orders', protect, orderController.getMyOrders);
router.get('/farmer-orders', protect, authorizeRoles('farmer', 'admin'), orderController.getFarmerOrders);
router.get('/farmer-stats', protect, authorizeRoles('farmer', 'admin'), orderController.getFarmerDashboardStats);
router.get('/:id', protect, orderController.getOrderById);
router.put('/:id/status', protect, authorizeRoles('farmer', 'admin'), orderController.updateOrderStatus);
router.put('/:id/cancel', protect, orderController.cancelOrder);

module.exports = router;
