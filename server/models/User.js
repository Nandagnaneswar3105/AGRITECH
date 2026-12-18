const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const USER_ROLES = [
  'farmer',
  'customer',
  'agricultural_shop',
  'juice_business',
  'goshala',
  'landowner',
  'admin',
];

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'customer',
      required: true,
    },
    state: { type: String, required: [true, 'State is required'], trim: true },
    district: { type: String, required: [true, 'District is required'], trim: true },
    village: { type: String, trim: true, default: '' },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    profileImage: {
      type: String,
      default: '',
    },
    // Business / Shop / Juice Business / Goshala fields
    businessDetails: {
      shopName: { type: String, trim: true, default: '' },
      businessCategory: { type: String, trim: true, default: '' },
      businessAddress: { type: String, trim: true, default: '' },
    },
    // Landowner fields
    landownerDetails: {
      landOwnershipDetails: { type: String, trim: true, default: '' },
      availableLandArea: { type: Number, default: 0 },
    },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    preferredLanguage: {
      type: String,
      enum: ['en', 'te', 'hi'],
      default: 'en',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, state: 1, district: 1 });
userSchema.index({ isActive: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
module.exports.USER_ROLES = USER_ROLES;
