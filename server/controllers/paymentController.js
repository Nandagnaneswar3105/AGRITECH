const Order = require('../models/Order');
const Payment = require('../models/Payment');
const {
  getPaymentConfig,
  createPaymentOrder,
  generateSandboxSignature,
  verifyPaymentSignature,
  verifyWebhookSignature,
  initiateRazorpayRefund,
} = require('../services/paymentService');
const { deductOrderStockAtomically } = require('./orderController');
const { createNotification } = require('../utils/notificationHelper');

exports.getRazorpayConfig = async (req, res) => {
  res.json({ success: true, ...getPaymentConfig() });
};

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId, method = 'Razorpay' } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    const rzpData = await createPaymentOrder({
      amountInRupees: order.finalAmount,
      receipt: order.orderNumber,
    });

    const payment = await Payment.create({
      order: order._id,
      user: req.user._id,
      razorpayOrderId: rzpData.razorpayOrderId,
      amount: order.finalAmount,
      currency: 'INR',
      method,
      mode: rzpData.mode,
      status: 'Created',
    });

    res.json({
      success: true,
      paymentId: payment._id,
      razorpayOrderId: rzpData.razorpayOrderId,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId: rzpData.keyId,
      mode: rzpData.mode,
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, simulateSandboxSuccess } = req.body;

    const order = await Order.findById(orderId);
    const payment = await Payment.findOne({ order: orderId, razorpayOrderId });

    if (!order || !payment) {
      return res.status(404).json({ success: false, message: 'Order or payment record not found' });
    }

    let payId = razorpayPaymentId;
    let sig = razorpaySignature;

    // Allow authenticated sandbox demo completion when Razorpay keys are unconfigured
    if (payment.mode === 'sandbox_demo' && simulateSandboxSuccess && !sig) {
      payId = payId || `pay_test_${Date.now()}`;
      sig = generateSandboxSignature(razorpayOrderId, payId);
    }

    const isValid = verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId: payId,
      razorpaySignature: sig,
      mode: payment.mode,
    });

    const io = req.app.get('io');

    if (!isValid) {
      payment.status = 'Failed';
      payment.failureReason = 'Server-side payment signature verification failed';
      await payment.save();

      order.paymentStatus = 'Failed';
      await order.save();

      await createNotification({
        userId: order.buyer,
        type: 'payment_failed',
        title: 'Payment Verification Failed',
        message: `Payment for order ${order.orderNumber} could not be verified.`,
        link: '/orders',
        io,
      });

      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // Deduct stock safely upon payment confirmation if not already deducted
    if (!order.stockDeducted) {
      try {
        await deductOrderStockAtomically(order.items);
        order.stockDeducted = true;
      } catch (stockErr) {
        payment.status = 'Refund Initiated';
        payment.failureReason = stockErr.message;
        await payment.save();
        order.paymentStatus = 'Refund Initiated';
        order.orderStatus = 'Refund Initiated';
        await order.save();
        return res.status(409).json({
          success: false,
          message: `${stockErr.message}. Refund initiated.`,
        });
      }
    }

    payment.razorpayPaymentId = payId;
    payment.razorpaySignature = sig;
    payment.status = 'Paid';
    await payment.save();

    order.paymentStatus = 'Paid';
    order.orderStatus = 'Order Confirmed';
    order.statusHistory.push({
      status: 'Order Confirmed',
      updatedBy: req.user._id,
      note: `Payment verified (${payment.mode})`,
    });
    await order.save();

    await createNotification({
      userId: order.buyer,
      type: 'payment_success',
      title: 'Payment Successful',
      message: `Payment of ₹${order.finalAmount} confirmed for order ${order.orderNumber}.`,
      link: '/orders',
      io,
    });

    res.json({
      success: true,
      message: 'Payment verified and order confirmed',
      order,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

exports.reportPaymentFailure = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, reason } = req.body;
    const payment = await Payment.findOneAndUpdate(
      { order: orderId, razorpayOrderId },
      { status: 'Failed', failureReason: reason || 'Payment cancelled or declined by bank/UPI' },
      { new: true }
    );
    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus: 'Failed' },
      { new: true }
    );

    const io = req.app.get('io');
    if (order) {
      await createNotification({
        userId: order.buyer,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: `Payment for order ${order.orderNumber} failed: ${reason || 'Transaction declined'}.`,
        link: '/orders',
        io,
      });
    }

    res.json({ success: true, payment, order });
  } catch (error) {
    next(error);
  }
};

exports.initiateRefund = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.buyer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to initiate refund' });
    }

    const payment = await Payment.findOne({
      order: order._id,
      status: { $in: ['Paid', 'Refund Initiated'] },
    });
    if (!payment) {
      return res.status(400).json({ success: false, message: 'No paid transaction found for refund' });
    }

    const refundResult = await initiateRazorpayRefund({
      razorpayPaymentId: payment.razorpayPaymentId,
      amountInRupees: order.finalAmount,
      mode: payment.mode,
    });

    payment.status = refundResult.status;
    payment.refundId = refundResult.refundId;
    payment.refundAmount = order.finalAmount;
    await payment.save();

    order.paymentStatus = refundResult.status;
    order.orderStatus = 'Refund Initiated';
    await order.save();

    res.json({
      success: true,
      message: 'Refund processed',
      refundId: refundResult.refundId,
      payment,
      order,
    });
  } catch (error) {
    next(error);
  }
};

exports.handleRazorpayWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = JSON.stringify(req.body);
    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = req.body?.event;
    const entity = req.body?.payload?.payment?.entity;
    if (entity?.order_id) {
      const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
      if (payment) {
        if (event === 'payment.captured') {
          payment.status = 'Paid';
          payment.razorpayPaymentId = entity.id;
          await payment.save();
          await Order.findByIdAndUpdate(payment.order, {
            paymentStatus: 'Paid',
            orderStatus: 'Order Confirmed',
          });
        } else if (event === 'payment.failed') {
          payment.status = 'Failed';
          payment.failureReason = entity.error_description || 'Webhook payment failure';
          await payment.save();
          await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'Failed' });
        }
      }
    }

    res.json({ success: true, received: true });
  } catch (error) {
    next(error);
  }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('order', 'orderNumber orderStatus finalAmount createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};
