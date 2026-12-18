const crypto = require('crypto');
const Razorpay = require('razorpay');
const env = require('../config/environment');

const isRazorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
const SANDBOX_SECRET = 'agritech_razorpay_test_sandbox_secret';

const getRazorpayMode = () => {
  if (!isRazorpayConfigured) return 'sandbox_demo';
  return env.RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'razorpay_live' : 'razorpay_test';
};

const getPaymentConfig = () => ({
  configured: isRazorpayConfigured,
  mode: getRazorpayMode(),
  keyId: isRazorpayConfigured ? env.RAZORPAY_KEY_ID : 'rzp_test_sandbox_mode',
  supportedMethods: ['UPI', 'Debit Card', 'Credit Card', 'Net Banking', 'Wallet'],
});

const getRazorpayClient = () => {
  if (!isRazorpayConfigured) return null;
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
};

const createPaymentOrder = async ({ amountInRupees, receipt }) => {
  const amountInPaise = Math.round(Number(amountInRupees) * 100);
  const client = getRazorpayClient();

  if (client) {
    const rzpOrder = await client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
    });
    return {
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: env.RAZORPAY_KEY_ID,
      mode: getRazorpayMode(),
    };
  }

  // Authenticated test sandbox when Razorpay keys are not yet added to .env
  const sandboxOrderId = `order_test_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  return {
    razorpayOrderId: sandboxOrderId,
    amount: amountInPaise,
    currency: 'INR',
    keyId: 'rzp_test_sandbox_mode',
    mode: 'sandbox_demo',
  };
};

const generateSandboxSignature = (razorpayOrderId, razorpayPaymentId) => {
  return crypto
    .createHmac('sha256', SANDBOX_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
};

const verifyPaymentSignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature, mode }) => {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const secret =
    mode === 'sandbox_demo' || !isRazorpayConfigured ? SANDBOX_SECRET : env.RAZORPAY_KEY_SECRET;

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  return expectedSignature === razorpaySignature;
};

const verifyWebhookSignature = (payloadString, signature) => {
  if (!signature) return false;
  const secret = env.RAZORPAY_WEBHOOK_SECRET || env.RAZORPAY_KEY_SECRET || SANDBOX_SECRET;
  const expected = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  return expected === signature;
};

const initiateRazorpayRefund = async ({ razorpayPaymentId, amountInRupees, mode }) => {
  const client = getRazorpayClient();
  if (client && mode !== 'sandbox_demo' && razorpayPaymentId && !razorpayPaymentId.startsWith('pay_test_')) {
    const refund = await client.payments.refund(razorpayPaymentId, {
      amount: Math.round(Number(amountInRupees) * 100),
    });
    return { refundId: refund.id, status: 'Refunded' };
  }
  return {
    refundId: `rfnd_test_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    status: 'Refund Initiated',
  };
};

module.exports = {
  isRazorpayConfigured,
  getPaymentConfig,
  createPaymentOrder,
  generateSandboxSignature,
  verifyPaymentSignature,
  verifyWebhookSignature,
  initiateRazorpayRefund,
};
