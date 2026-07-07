const mongoose = require('mongoose');

const HouseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    rent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [0, 'Rent cannot be negative'],
    },
    location: {
      type: String,
      required: [true, 'Location address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      default: 'Telangana',
      trim: true,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
    latitude: {
      type: Number,
      default: 17.3850,
    },
    longitude: {
      type: Number,
      default: 78.4867,
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    amenities: {
      type: String,
      default: '',
    },
    ownerPhone: {
      type: String,
      default: '',
    },
    ownerEmail: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Rented'],
      default: 'Available',
    },
    locationPoint: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    propertyType: {
      type: String,
      enum: ['house', 'apartment', 'studio', 'villa'],
      required: [true, 'Property type is required'],
    },
    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: [0, 'Bedrooms cannot be negative'],
    },
    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: [0, 'Bathrooms cannot be negative'],
    },
    parking: {
      type: Boolean,
      default: false,
    },
    furnished: {
      type: String,
      enum: ['unfurnished', 'semi-furnished', 'fully-furnished'],
      required: [true, 'Furnished state is required'],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    images: {
      type: [String],
      default: [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// GeoJSON index for location-based search
HouseSchema.index({ locationPoint: '2dsphere' });
HouseSchema.index({ city: 'text', title: 'text', location: 'text' });

// pre-save hook to populate locationPoint from latitude & longitude
HouseSchema.pre('validate', function (next) {
  if (this.latitude !== undefined && this.longitude !== undefined) {
    this.locationPoint = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude], // GeoJSON uses [longitude, latitude]
    };
  }
  next();
});

module.exports = mongoose.model('House', HouseSchema);
