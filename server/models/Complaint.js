const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Product Quality',
        'Payment Issues',
        'Delivery Issues',
        'Fraudulent Listings',
        'User Behaviour',
        'Land Leasing',
        'Other Problems',
      ],
    },
    subject: { type: String, trim: true, default: '' },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
    },
    supportingImage: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Resolved', 'Rejected'],
      default: 'Submitted',
    },
    adminResponse: { type: String, trim: true, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

complaintSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
