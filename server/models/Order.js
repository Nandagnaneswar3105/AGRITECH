const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Refund Initiated',
];

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  unit: { type: String, default: 'kg' },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  originalUnitPrice: { type: Number, min: 0 },
  subtotal: { type: Number, required: true, min: 0 },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    finalAmount: { type: Number, required: true, min: 0 },
    deliveryAddress: {
      fullName: { type: String, required: true },
      mobile: { type: String, required: true },
      addressLine: { type: String, required: true },
      village: { type: String, default: '' },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, default: '' },
    },
    paymentMethod: {
      type: String,
      enum: ['Razorpay', 'UPI', 'Card', 'NetBanking', 'Cash on Delivery'],
      default: 'Razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refund Initiated', 'Refunded'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'Order Placed',
    },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    stockDeducted: { type: Boolean, default: false },
    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.index({ buyer: 1, createdAt: -1 });
orderSchema.index({ 'items.farmer': 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, paymentStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
