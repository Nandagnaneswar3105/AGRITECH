const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { uploadImage } = require('../config/cloudinary');

exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'fullName',
      'mobile',
      'state',
      'district',
      'village',
      'address',
      'preferredLanguage',
    ];
    const updates = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    if (req.file) {
      const uploaded = await uploadImage(req.file.path, 'agritech/profiles');
      if (uploaded?.url) updates.profileImage = uploaded.url;
    }

    if (['agricultural_shop', 'juice_business', 'goshala'].includes(req.user.role)) {
      updates.businessDetails = {
        shopName: req.body.shopName ?? req.user.businessDetails?.shopName ?? '',
        businessCategory: req.body.businessCategory ?? req.user.businessDetails?.businessCategory ?? '',
        businessAddress: req.body.businessAddress ?? req.user.businessDetails?.businessAddress ?? '',
      };
    }

    if (req.user.role === 'landowner') {
      updates.landownerDetails = {
        landOwnershipDetails:
          req.body.landOwnershipDetails ?? req.user.landownerDetails?.landOwnershipDetails ?? '',
        availableLandArea:
          req.body.availableLandArea !== undefined
            ? Number(req.body.availableLandArea)
            : req.user.landownerDetails?.availableLandArea ?? 0,
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    let farmerProfile = null;
    if (req.user.role === 'farmer') {
      const fpUpdates = {};
      if (req.body.farmName !== undefined) fpUpdates.farmName = req.body.farmName;
      if (req.body.farmerId !== undefined) fpUpdates.farmerId = req.body.farmerId;
      if (req.body.farmingExperience !== undefined)
        fpUpdates.farmingExperience = Number(req.body.farmingExperience);
      if (req.body.landArea !== undefined) fpUpdates.landArea = Number(req.body.landArea);
      if (req.body.farmingType !== undefined) fpUpdates.farmingType = req.body.farmingType;
      if (req.body.bio !== undefined) fpUpdates.bio = req.body.bio;
      if (req.body.whatsappConsent !== undefined)
        fpUpdates.whatsappConsent = req.body.whatsappConsent !== false && req.body.whatsappConsent !== 'false';
      if (req.body.mainCrops !== undefined) {
        fpUpdates.mainCrops = Array.isArray(req.body.mainCrops)
          ? req.body.mainCrops
          : String(req.body.mainCrops)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
      }

      farmerProfile = await FarmerProfile.findOneAndUpdate(
        { user: req.user._id },
        fpUpdates,
        { new: true, upsert: true }
      );
    }

    res.json({ success: true, message: 'Profile updated successfully', user, farmerProfile });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === productId);

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();

    const populated = await User.findById(req.user._id)
      .select('wishlist')
      .populate('wishlist', 'name pricePerKg images unit categoryName availabilityStatus deal');

    res.json({
      success: true,
      wishlisted: !exists,
      wishlist: populated.wishlist,
    });
  } catch (error) {
    next(error);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('wishlist')
      .populate({
        path: 'wishlist',
        populate: { path: 'farmer', select: 'fullName district state' },
      });
    res.json({ success: true, wishlist: user?.wishlist || [] });
  } catch (error) {
    next(error);
  }
};

exports.getFarmerPublicProfile = async (req, res, next) => {
  try {
    const farmer = await User.findOne({ _id: req.params.id, role: 'farmer', isActive: true }).select(
      'fullName state district village profileImage mobile createdAt'
    );
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer profile not found' });
    }

    const [farmerProfile, products] = await Promise.all([
      FarmerProfile.findOne({ user: farmer._id }),
      Product.find({ farmer: farmer._id, isRemovedByAdmin: false }).sort({ createdAt: -1 }),
    ]);

    res.json({ success: true, farmer, farmerProfile, products });
  } catch (error) {
    next(error);
  }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

exports.markNotificationRead = async (req, res, next) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notif) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, notification: notif });
  } catch (error) {
    next(error);
  }
};

exports.markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};
