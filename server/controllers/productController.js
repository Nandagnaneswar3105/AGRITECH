const Product = require('../models/Product');
const ProductCategory = require('../models/ProductCategory');
const Review = require('../models/Review');
const FarmerProfile = require('../models/FarmerProfile');
const { uploadImage } = require('../config/cloudinary');

// Automatically deactivate expired deals before serving queries
const deactivateExpiredDeals = async () => {
  await Product.updateMany(
    { 'deal.isActive': true, 'deal.expiryDate': { $lte: new Date() } },
    { $set: { 'deal.isActive': false } }
  );
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await ProductCategory.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

exports.getProducts = async (req, res, next) => {
  try {
    await deactivateExpiredDeals();

    const {
      search,
      category,
      state,
      district,
      organic,
      minPrice,
      maxPrice,
      dealsOnly,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isRemovedByAdmin: false };

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { categoryName: new RegExp(search, 'i') },
        { district: new RegExp(search, 'i') },
        { state: new RegExp(search, 'i') },
      ];
    }
    if (category && category !== 'All') query.categoryName = category;
    if (state) query.state = new RegExp(state, 'i');
    if (district) query.district = new RegExp(district, 'i');
    if (organic === 'true') query.isOrganic = true;
    if (dealsOnly === 'true') {
      query['deal.isActive'] = true;
      query['deal.expiryDate'] = { $gt: new Date() };
    }
    if (minPrice || maxPrice) {
      query.pricePerKg = {};
      if (minPrice) query.pricePerKg.$gte = Number(minPrice);
      if (maxPrice) query.pricePerKg.$lte = Number(maxPrice);
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { pricePerKg: 1 };
    else if (sort === 'price_desc') sortObj = { pricePerKg: -1 };
    else if (sort === 'rating') sortObj = { ratingsAverage: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('farmer', 'fullName mobile state district village profileImage')
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    await deactivateExpiredDeals();
    const product = await Product.findOne({ _id: req.params.id, isRemovedByAdmin: false }).populate(
      'farmer',
      'fullName mobile state district village profileImage'
    );
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const [farmerProfile, reviews] = await Promise.all([
      FarmerProfile.findOne({ user: product.farmer._id }),
      Review.find({ product: product._id })
        .populate('user', 'fullName profileImage role')
        .sort({ createdAt: -1 }),
    ]);

    res.json({ success: true, product, farmerProfile, reviews });
  } catch (error) {
    next(error);
  }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    await deactivateExpiredDeals();
    const products = await Product.find({ farmer: req.user._id, isRemovedByAdmin: false }).sort({
      createdAt: -1,
    });
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      categoryName,
      description,
      pricePerKg,
      availableQuantity,
      unit,
      quality,
      harvestDate,
      isOrganic,
      village,
      district,
      state,
      showPhone,
      whatsappConsent,
      imageUrl,
      // Optional Deal fields
      isDeal,
      dealType,
      discountedPrice,
      dealQuantity,
      dealExpiryDate,
    } = req.body;

    const categoryDoc = await ProductCategory.findOne({ name: categoryName });

    const uploadedImages = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const up = await uploadImage(file.path, 'agritech/products');
        if (up?.url) uploadedImages.push(up.url);
      }
    }
    if (imageUrl) {
      uploadedImages.push(imageUrl);
    }

    const numericPrice = Number(pricePerKg);
    const dealObj = { isDeal: false, isActive: false };

    if (isDeal === true || isDeal === 'true') {
      const discPrice = Number(discountedPrice);
      if (discPrice > 0 && discPrice < numericPrice && dealExpiryDate) {
        const pct = Math.round(((numericPrice - discPrice) / numericPrice) * 100);
        dealObj.isDeal = true;
        dealObj.dealType = dealType || 'Daily Deal';
        dealObj.originalPrice = numericPrice;
        dealObj.discountedPrice = discPrice;
        dealObj.discountPercentage = pct;
        dealObj.dealQuantity = Number(dealQuantity) || Number(availableQuantity);
        dealObj.expiryDate = new Date(dealExpiryDate);
        dealObj.isActive = new Date(dealExpiryDate) > new Date();
      }
    }

    const product = await Product.create({
      farmer: req.user._id,
      name,
      category: categoryDoc?._id,
      categoryName,
      description,
      images: uploadedImages,
      pricePerKg: dealObj.isActive ? dealObj.discountedPrice : numericPrice,
      availableQuantity: Number(availableQuantity),
      unit: unit || 'kg',
      quality: quality || 'Grade A',
      harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
      isOrganic: isOrganic === true || isOrganic === 'true',
      village: village || req.user.village || '',
      district: district || req.user.district,
      state: state || req.user.state,
      farmerContact: {
        phone: req.user.mobile,
        showPhone: showPhone !== 'false' && showPhone !== false,
        whatsappConsent: whatsappConsent !== 'false' && whatsappConsent !== false,
      },
      deal: dealObj,
    });

    res.status(201).json({ success: true, message: 'Product listed successfully', product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this product' });
    }

    const fields = [
      'name',
      'categoryName',
      'description',
      'pricePerKg',
      'availableQuantity',
      'unit',
      'quality',
      'harvestDate',
      'village',
      'district',
      'state',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        product[f] = ['pricePerKg', 'availableQuantity'].includes(f) ? Number(req.body[f]) : req.body[f];
      }
    });

    if (req.body.isOrganic !== undefined) {
      product.isOrganic = req.body.isOrganic === true || req.body.isOrganic === 'true';
    }

    if (req.body.categoryName) {
      const catDoc = await ProductCategory.findOne({ name: req.body.categoryName });
      if (catDoc) product.category = catDoc._id;
    }

    if (req.files && req.files.length > 0) {
      const imgs = [];
      for (const file of req.files) {
        const up = await uploadImage(file.path, 'agritech/products');
        if (up?.url) imgs.push(up.url);
      }
      if (imgs.length > 0) product.images = imgs;
    } else if (req.body.imageUrl) {
      product.images = [req.body.imageUrl];
    }

    // Handle deal updates
    if (req.body.isDeal !== undefined) {
      const activeDeal = req.body.isDeal === true || req.body.isDeal === 'true';
      if (activeDeal) {
        const orig = Number(req.body.originalPrice || product.deal?.originalPrice || product.pricePerKg);
        const disc = Number(req.body.discountedPrice);
        if (disc > 0 && disc < orig && req.body.dealExpiryDate) {
          product.deal = {
            isDeal: true,
            dealType: req.body.dealType || 'Daily Deal',
            originalPrice: orig,
            discountedPrice: disc,
            discountPercentage: Math.round(((orig - disc) / orig) * 100),
            dealQuantity: Number(req.body.dealQuantity) || product.availableQuantity,
            expiryDate: new Date(req.body.dealExpiryDate),
            isActive: new Date(req.body.dealExpiryDate) > new Date(),
          };
          if (product.deal.isActive) product.pricePerKg = disc;
        }
      } else {
        if (product.deal?.originalPrice) {
          product.pricePerKg = product.deal.originalPrice;
        }
        product.deal = { isDeal: false, isActive: false };
      }
    }

    await product.save();
    res.json({ success: true, message: 'Product updated successfully', product });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (product.farmer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    await Product.findByIdAndDelete(product._id);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const review = await Review.findOneAndUpdate(
      { product: product._id, user: req.user._id },
      { rating: Number(rating), comment },
      { upsert: true, new: true, runValidators: true }
    );

    const allReviews = await Review.find({ product: product._id });
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);
    product.ratingsAverage = Number(avg.toFixed(1));
    product.ratingsCount = allReviews.length;
    await product.save();

    const populatedReview = await Review.findById(review._id).populate('user', 'fullName role');
    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: populatedReview,
      ratingsAverage: product.ratingsAverage,
      ratingsCount: product.ratingsCount,
    });
  } catch (error) {
    next(error);
  }
};
