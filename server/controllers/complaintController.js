const Complaint = require('../models/Complaint');
const { uploadImage } = require('../config/cloudinary');

exports.createComplaint = async (req, res, next) => {
  try {
    const { category, subject, description } = req.body;
    let supportingImage = '';
    if (req.file) {
      const up = await uploadImage(req.file.path, 'agritech/complaints');
      supportingImage = up?.url || '';
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      category,
      subject: subject || category,
      description,
      supportingImage,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully. Our support team will review it shortly.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};
