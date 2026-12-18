const mongoose = require('mongoose');

const landListingSchema = new mongoose.Schema(
  {
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Land title is required'],
      trim: true,
      maxlength: 150,
    },
    images: [{ type: String }],
    location: { type: String, required: true, trim: true },
    village: { type: String, trim: true, default: '' },
    district: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    coordinates: {
      lat: { type: Number, default: 17.385 },
      lng: { type: Number, default: 78.4867 },
    },
    totalAcreage: {
      type: Number,
      required: [true, 'Total acreage is required'],
      min: [0.1, 'Acreage must be greater than 0'],
    },
    soilType: {
      type: String,
      required: true,
      enum: ['Alluvial', 'Black Cotton', 'Red Soil', 'Laterite', 'Sandy Loam', 'Clay Loam', 'Loamy', 'Other'],
    },
    waterAvailability: {
      type: String,
      required: true,
      enum: ['Abundant', 'Good', 'Moderate', 'Seasonal', 'Limited'],
    },
    irrigationFacilities: {
      type: String,
      required: true,
      trim: true,
    },
    electricityAvailability: { type: Boolean, default: true },
    roadAccessibility: { type: String, default: 'Paved Road Access' },
    suitableCrops: [{ type: String, trim: true }],
    leaseDuration: { type: String, required: true, trim: true },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [1, 'Rental price must be positive'],
    },
    rentalPeriodUnit: {
      type: String,
      enum: ['per month', 'per season', 'per year'],
      default: 'per year',
    },
    additionalInfo: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Available', 'Under Discussion', 'Leased', 'Inactive'],
      default: 'Available',
    },
  },
  { timestamps: true }
);

landListingSchema.index({ state: 1, district: 1, status: 1 });
landListingSchema.index({ totalAcreage: 1, rentalPrice: 1 });

module.exports = mongoose.model('LandListing', landListingSchema);
