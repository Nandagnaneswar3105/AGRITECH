const mongoose = require('mongoose');

const LEASE_STATUSES = ['Pending', 'Accepted', 'Rejected', 'Under Discussion', 'Agreement Completed'];

const leaseRequestSchema = new mongoose.Schema(
  {
    landListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandListing',
      required: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    proposedDuration: { type: String, required: true, trim: true },
    proposedStartDate: { type: Date },
    intendedCrops: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: LEASE_STATUSES,
      default: 'Pending',
    },
    landownerRemarks: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

leaseRequestSchema.index({ farmer: 1, createdAt: -1 });
leaseRequestSchema.index({ landowner: 1, status: 1 });

module.exports = mongoose.model('LeaseRequest', leaseRequestSchema);
module.exports.LEASE_STATUSES = LEASE_STATUSES;
