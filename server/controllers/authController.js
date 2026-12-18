const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const env = require('../config/environment');
const { uploadImage } = require('../config/cloudinary');

const PUBLIC_ROLES = [
  'farmer',
  'customer',
  'agricultural_shop',
  'juice_business',
  'goshala',
  'landowner',
];

const signToken = (id) =>
  jwt.sign({ id }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRE || '7d' });

exports.register = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      role,
      state,
      district,
      village,
      address,
      preferredLanguage,
      // Farmer fields
      farmerId,
      farmName,
      farmingExperience,
      landArea,
      mainCrops,
      farmingType,
      whatsappConsent,
      // Shop / Business fields
      shopName,
      businessCategory,
      businessAddress,
      // Landowner fields
      landOwnershipDetails,
      availableLandArea,
    } = req.body;

    if (!role || !PUBLIC_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration role. Administrator self-registration is strictly prohibited.',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and Confirm Password do not match',
      });
    }

    const existing = await User.findOne({ email: email?.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    let profileImageUrl = '';
    if (req.file) {
      const uploaded = await uploadImage(req.file.path, 'agritech/profiles');
      profileImageUrl = uploaded?.url || '';
    }

    const userData = {
      fullName,
      email,
      mobile,
      password,
      role,
      state,
      district,
      village: village || '',
      address,
      profileImage: profileImageUrl,
      preferredLanguage: preferredLanguage || 'en',
    };

    if (['agricultural_shop', 'juice_business', 'goshala'].includes(role)) {
      userData.businessDetails = {
        shopName: shopName || fullName,
        businessCategory: businessCategory || role,
        businessAddress: businessAddress || address,
      };
    }

    if (role === 'landowner') {
      userData.landownerDetails = {
        landOwnershipDetails: landOwnershipDetails || '',
        availableLandArea: Number(availableLandArea) || 0,
      };
    }

    const user = await User.create(userData);

    let farmerProfile = null;
    if (role === 'farmer') {
      const parsedCrops = Array.isArray(mainCrops)
        ? mainCrops
        : typeof mainCrops === 'string'
        ? mainCrops.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      farmerProfile = await FarmerProfile.create({
        user: user._id,
        farmerId: farmerId || '',
        farmName: farmName || `${fullName}'s Farm`,
        farmingExperience: Number(farmingExperience) || 0,
        landArea: Number(landArea) || 1,
        mainCrops: parsedCrops,
        farmingType: farmingType || 'Mixed',
        whatsappConsent: whatsappConsent !== 'false' && whatsappConsent !== false,
      });
    }

    const token = signToken(user._id);
    const safeUser = await User.findById(user._id).select('-password');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: safeUser,
      farmerProfile,
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact AgriTech Administrator.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    let farmerProfile = null;
    if (user.role === 'farmer') {
      farmerProfile = await FarmerProfile.findOne({ user: user._id });
    }

    const token = signToken(user._id);
    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userObj,
      farmerProfile,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password').populate('wishlist', 'name pricePerKg images unit');
    let farmerProfile = null;
    if (user.role === 'farmer') {
      farmerProfile = await FarmerProfile.findOne({ user: user._id });
    }
    res.json({ success: true, user, farmerProfile });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No user found with that email address' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message:
        'Password reset token generated. (In production, send via email/SMS; for local verification the token is returned below.)',
      resetToken,
      expiresAt: user.resetPasswordExpire,
    });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required' });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successful. You may now log in.' });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};
