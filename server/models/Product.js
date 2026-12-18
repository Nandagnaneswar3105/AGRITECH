const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 120,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductCategory',
    },
    categoryName: {
      type: String,
      required: [true, 'Product category is required'],
      enum: [
        'Fruits',
        'Vegetables',
        'Grains',
        'Pulses',
        'Millets',
        'Spices',
        'Dairy Products',
        'Flowers',
        'Seeds',
        'Organic Products',
        'Other Agricultural Products',
      ],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    images: [{ type: String }],
    pricePerKg: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be greater than 0'],
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    unit: {
      type: String,
      enum: ['kg', 'quintal', 'ton', 'litre', 'dozen', 'bunch', 'bag', 'piece'],
      default: 'kg',
    },
    quality: {
      type: String,
      enum: ['Grade A', 'Grade B', 'Export Quality', 'Standard'],
      default: 'Grade A',
    },
    harvestDate: { type: Date, default: Date.now },
    isOrganic: { type: Boolean, default: false },
    village: { type: String, trim: true, default: '' },
    district: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    farmerContact: {
      phone: { type: String, trim: true, default: '' },
      showPhone: { type: Boolean, default: true },
      whatsappConsent: { type: Boolean, default: true },
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Low Stock', 'Out of Stock'],
      default: 'Available',
    },
    deal: {
      isDeal: { type: Boolean, default: false },
      dealType: {
        type: String,
        enum: ['Daily Deal', 'Weekly Deal', 'Festival Offer', 'Bulk Purchase', 'Surplus Offer', ''],
        default: '',
      },
      originalPrice: { type: Number, min: 0 },
      discountedPrice: { type: Number, min: 0 },
      discountPercentage: { type: Number, min: 0, max: 95, default: 0 },
      dealQuantity: { type: Number, min: 0, default: 0 },
      expiryDate: { type: Date },
      isActive: { type: Boolean, default: false },
    },
    ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0 },
    isRemovedByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', categoryName: 'text' });
productSchema.index({ categoryName: 1, state: 1, district: 1, pricePerKg: 1 });
productSchema.index({ farmer: 1 });
productSchema.index({ 'deal.isActive': 1, 'deal.expiryDate': 1 });

productSchema.pre('save', function (next) {
  if (this.availableQuantity <= 0) {
    this.availabilityStatus = 'Out of Stock';
  } else if (this.availableQuantity <= 10) {
    this.availabilityStatus = 'Low Stock';
  } else {
    this.availabilityStatus = 'Available';
  }

  if (this.deal && this.deal.isDeal && this.deal.expiryDate && new Date(this.deal.expiryDate) <= new Date()) {
    this.deal.isActive = false;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
