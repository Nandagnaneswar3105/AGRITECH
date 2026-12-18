const User = require('../models/User');
const Product = require('../models/Product');
const ProductCategory = require('../models/ProductCategory');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const Complaint = require('../models/Complaint');
const MarketPrice = require('../models/MarketPrice');
const AgriculturalAnnouncement = require('../models/AgriculturalAnnouncement');
const { createNotification } = require('../utils/notificationHelper');

exports.getAdminDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalFarmers,
      totalCustomers,
      totalAgriShops,
      totalBusinesses,
      totalProducts,
      totalOrders,
      paidOrders,
      totalLandListings,
      pendingLeaseRequests,
      pendingComplaints,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'farmer' }),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'agricultural_shop' }),
      User.countDocuments({ role: { $in: ['agricultural_shop', 'juice_business', 'goshala'] } }),
      Product.countDocuments({ isRemovedByAdmin: false }),
      Order.countDocuments(),
      Order.find({ orderStatus: { $nin: ['Cancelled', 'Refund Initiated'] } }).select('finalAmount createdAt'),
      LandListing.countDocuments(),
      LeaseRequest.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: { $in: ['Submitted', 'Under Review'] } }),
    ]);

    const totalSales = paidOrders.reduce((s, o) => s + (o.finalAmount || 0), 0);

    // Role distribution for analytics chart
    const roleCounts = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    // Orders by status
    const orderStatusCounts = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 }, amount: { $sum: '$finalAmount' } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalFarmers,
        totalCustomers,
        totalAgriShops,
        totalBusinesses,
        totalProducts,
        totalOrders,
        totalSales,
        totalLandListings,
        pendingLeaseRequests,
        pendingComplaints,
      },
      analytics: {
        roleCounts,
        orderStatusCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const query = {};
    if (role && role !== 'all') {
      if (role === 'businesses') {
        query.role = { $in: ['agricultural_shop', 'juice_business', 'goshala'] };
      } else {
        query.role = role;
      }
    }
    if (search) {
      query.$or = [
        { fullName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { district: new RegExp(search, 'i') },
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

exports.toggleUserActiveStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin' && user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate your own admin account' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    next(error);
  }
};

exports.getAllProductsAdmin = async (req, res, next) => {
  try {
    const products = await Product.find()
      .populate('farmer', 'fullName email district state')
      .sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

exports.toggleRemoveProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.isRemovedByAdmin = !product.isRemovedByAdmin;
    await product.save();
    res.json({
      success: true,
      message: product.isRemovedByAdmin ? 'Listing removed by admin' : 'Listing restored',
      product,
    });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, description, icon } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const category = await ProductCategory.create({ name, slug, description, icon });
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

exports.toggleCategory = async (req, res, next) => {
  try {
    const category = await ProductCategory.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    category.isActive = !category.isActive;
    await category.save();
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'fullName email mobile')
      .populate('items.farmer', 'fullName mobile')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

exports.getAllPaymentsAdmin = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('user', 'fullName email role')
      .populate('order', 'orderNumber orderStatus finalAmount')
      .sort({ createdAt: -1 });
    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

exports.getAllLandAndLeasesAdmin = async (req, res, next) => {
  try {
    const [lands, leaseRequests] = await Promise.all([
      LandListing.find().populate('landowner', 'fullName mobile email').sort({ createdAt: -1 }),
      LeaseRequest.find()
        .populate('landListing', 'title district state')
        .populate('farmer', 'fullName mobile')
        .populate('landowner', 'fullName mobile')
        .sort({ createdAt: -1 }),
    ]);
    res.json({ success: true, lands, leaseRequests });
  } catch (error) {
    next(error);
  }
};

exports.getAllComplaintsAdmin = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('user', 'fullName email role mobile')
      .sort({ createdAt: -1 });
    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

exports.respondToComplaint = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    complaint.status = status || complaint.status;
    complaint.adminResponse = adminResponse || complaint.adminResponse;
    complaint.reviewedBy = req.user._id;
    if (status === 'Resolved') complaint.resolvedAt = new Date();
    await complaint.save();

    const io = req.app.get('io');
    await createNotification({
      userId: complaint.user,
      type: 'complaint_response',
      title: 'Complaint Updated by Admin',
      message: `Your complaint (${complaint.category}) status is now "${complaint.status}".`,
      link: '/complaints',
      io,
    });

    res.json({ success: true, message: 'Complaint updated', complaint });
  } catch (error) {
    next(error);
  }
};

exports.addMarketPriceAdmin = async (req, res, next) => {
  try {
    const price = await MarketPrice.create({
      ...req.body,
      source: req.body.source || 'Administrator Verified Entry',
      isDemoData: false,
    });
    res.status(201).json({ success: true, price });
  } catch (error) {
    next(error);
  }
};

exports.publishAnnouncement = async (req, res, next) => {
  try {
    const { title, content, category, targetStates, targetCrops, priority } = req.body;
    const announcement = await AgriculturalAnnouncement.create({
      title,
      content,
      category: category || 'General',
      targetStates: Array.isArray(targetStates)
        ? targetStates
        : String(targetStates || 'All States').split(',').map((s) => s.trim()).filter(Boolean),
      targetCrops: Array.isArray(targetCrops)
        ? targetCrops
        : String(targetCrops || '').split(',').map((s) => s.trim()).filter(Boolean),
      priority: priority || 'Normal',
      publishedBy: req.user._id,
    });
    res.status(201).json({ success: true, announcement });
  } catch (error) {
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    await AgriculturalAnnouncement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Announcement removed' });
  } catch (error) {
    next(error);
  }
};
