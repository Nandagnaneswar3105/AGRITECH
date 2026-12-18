const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const { uploadImage } = require('../config/cloudinary');
const { createNotification } = require('../utils/notificationHelper');

exports.getLandListings = async (req, res, next) => {
  try {
    const { state, district, minAcreage, maxAcreage, maxPrice, soilType, search } = req.query;
    const query = { status: { $ne: 'Inactive' } };

    if (state) query.state = new RegExp(state, 'i');
    if (district) query.district = new RegExp(district, 'i');
    if (soilType && soilType !== 'All') query.soilType = soilType;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') },
        { district: new RegExp(search, 'i') },
        { state: new RegExp(search, 'i') },
      ];
    }
    if (minAcreage || maxAcreage) {
      query.totalAcreage = {};
      if (minAcreage) query.totalAcreage.$gte = Number(minAcreage);
      if (maxAcreage) query.totalAcreage.$lte = Number(maxAcreage);
    }
    if (maxPrice) {
      query.rentalPrice = { $lte: Number(maxPrice) };
    }

    const lands = await LandListing.find(query)
      .populate('landowner', 'fullName mobile state district email')
      .sort({ createdAt: -1 });

    res.json({ success: true, lands });
  } catch (error) {
    next(error);
  }
};

exports.getMyLandListings = async (req, res, next) => {
  try {
    const lands = await LandListing.find({ landowner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, lands });
  } catch (error) {
    next(error);
  }
};

exports.createLandListing = async (req, res, next) => {
  try {
    const {
      title,
      location,
      village,
      district,
      state,
      lat,
      lng,
      totalAcreage,
      soilType,
      waterAvailability,
      irrigationFacilities,
      electricityAvailability,
      roadAccessibility,
      suitableCrops,
      leaseDuration,
      rentalPrice,
      rentalPeriodUnit,
      additionalInfo,
      imageUrl,
    } = req.body;

    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const up = await uploadImage(file.path, 'agritech/lands');
        if (up?.url) images.push(up.url);
      }
    }
    if (imageUrl) images.push(imageUrl);

    const parsedCrops = Array.isArray(suitableCrops)
      ? suitableCrops
      : typeof suitableCrops === 'string'
      ? suitableCrops.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const land = await LandListing.create({
      landowner: req.user._id,
      title,
      images,
      location,
      village: village || '',
      district: district || req.user.district,
      state: state || req.user.state,
      coordinates: {
        lat: lat ? Number(lat) : 17.385,
        lng: lng ? Number(lng) : 78.4867,
      },
      totalAcreage: Number(totalAcreage),
      soilType,
      waterAvailability,
      irrigationFacilities,
      electricityAvailability:
        electricityAvailability === true || electricityAvailability === 'true',
      roadAccessibility: roadAccessibility || 'Paved Road Access',
      suitableCrops: parsedCrops,
      leaseDuration,
      rentalPrice: Number(rentalPrice),
      rentalPeriodUnit: rentalPeriodUnit || 'per year',
      additionalInfo: additionalInfo || '',
    });

    res.status(201).json({ success: true, message: 'Land listing created', land });
  } catch (error) {
    next(error);
  }
};

exports.updateLandListing = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.id);
    if (!land) return res.status(404).json({ success: false, message: 'Land listing not found' });

    if (land.landowner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this land listing' });
    }

    const updatable = [
      'title',
      'location',
      'village',
      'district',
      'state',
      'totalAcreage',
      'soilType',
      'waterAvailability',
      'irrigationFacilities',
      'roadAccessibility',
      'leaseDuration',
      'rentalPrice',
      'rentalPeriodUnit',
      'additionalInfo',
      'status',
    ];
    updatable.forEach((f) => {
      if (req.body[f] !== undefined) {
        land[f] = ['totalAcreage', 'rentalPrice'].includes(f) ? Number(req.body[f]) : req.body[f];
      }
    });

    if (req.body.electricityAvailability !== undefined) {
      land.electricityAvailability =
        req.body.electricityAvailability === true || req.body.electricityAvailability === 'true';
    }
    if (req.body.suitableCrops !== undefined) {
      land.suitableCrops = Array.isArray(req.body.suitableCrops)
        ? req.body.suitableCrops
        : String(req.body.suitableCrops).split(',').map((s) => s.trim()).filter(Boolean);
    }

    await land.save();
    res.json({ success: true, message: 'Land listing updated', land });
  } catch (error) {
    next(error);
  }
};

exports.deleteLandListing = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.id);
    if (!land) return res.status(404).json({ success: false, message: 'Land listing not found' });
    if (land.landowner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }
    await LandListing.findByIdAndDelete(land._id);
    res.json({ success: true, message: 'Land listing removed' });
  } catch (error) {
    next(error);
  }
};

exports.submitLeaseRequest = async (req, res, next) => {
  try {
    const { landListingId, proposedDuration, proposedStartDate, intendedCrops, message } = req.body;
    const land = await LandListing.findById(landListingId);
    if (!land) return res.status(404).json({ success: false, message: 'Land listing not found' });

    const request = await LeaseRequest.create({
      landListing: land._id,
      farmer: req.user._id,
      landowner: land.landowner,
      proposedDuration,
      proposedStartDate: proposedStartDate ? new Date(proposedStartDate) : undefined,
      intendedCrops,
      message,
    });

    const io = req.app.get('io');
    await createNotification({
      userId: land.landowner,
      type: 'lease_request',
      title: 'New Agricultural Lease Request',
      message: `${req.user.fullName} submitted a lease request for "${land.title}".`,
      link: '/dashboard/landowner',
      metadata: { leaseRequestId: request._id },
      io,
    });

    res.status(201).json({ success: true, message: 'Lease request submitted', leaseRequest: request });
  } catch (error) {
    next(error);
  }
};

exports.getMyLeaseRequests = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'landowner' ? { landowner: req.user._id } : { farmer: req.user._id };

    const requests = await LeaseRequest.find(filter)
      .populate('landListing', 'title location district state totalAcreage rentalPrice rentalPeriodUnit')
      .populate('farmer', 'fullName mobile email state district')
      .populate('landowner', 'fullName mobile email state district')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

exports.updateLeaseRequestStatus = async (req, res, next) => {
  try {
    const { status, landownerRemarks } = req.body;
    const leaseReq = await LeaseRequest.findById(req.params.id).populate('landListing');
    if (!leaseReq) {
      return res.status(404).json({ success: false, message: 'Lease request not found' });
    }

    if (leaseReq.landowner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this lease request' });
    }

    leaseReq.status = status;
    if (landownerRemarks !== undefined) leaseReq.landownerRemarks = landownerRemarks;
    await leaseReq.save();

    if (status === 'Agreement Completed' && leaseReq.landListing) {
      await LandListing.findByIdAndUpdate(leaseReq.landListing._id, { status: 'Leased' });
    } else if (status === 'Under Discussion' && leaseReq.landListing) {
      await LandListing.findByIdAndUpdate(leaseReq.landListing._id, { status: 'Under Discussion' });
    }

    const io = req.app.get('io');
    await createNotification({
      userId: leaseReq.farmer,
      type: 'lease_update',
      title: 'Lease Request Status Updated',
      message: `Your lease request for "${leaseReq.landListing?.title}" is now "${status}".`,
      link: '/dashboard/farmer/lease-requests',
      io,
    });

    res.json({ success: true, message: 'Lease request updated', leaseRequest: leaseReq });
  } catch (error) {
    next(error);
  }
};
