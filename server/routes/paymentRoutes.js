const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/config', paymentController.getRazorpayConfig);
router.post('/webhook', paymentController.handleRazorpayWebhook);
router.post('/create-order', protect, paymentController.createRazorpayOrder);
router.post('/verify', protect, paymentController.verifyPayment);
router.post('/failure', protect, paymentController.reportPaymentFailure);
router.post('/refund', protect, paymentController.initiateRefund);
router.get('/my-payments', protect, paymentController.getMyPayments);

module.exports = router;
