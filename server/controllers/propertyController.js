const House = require('../models/House');

// @desc    Get all properties with filters
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res, next) => {
  try {
    const {
      city,
      search,
      minRent,
      maxRent,
      bedrooms,
      bathrooms,
      propertyType,
      parking,
      furnished,
      availability,
      lat,
      lng,
      radius,
    } = req.query;

    let query = {};

    // Filter by City
    if (city) {
      query.city = { $regex: `^${city.trim()}$`, $options: 'i' };
    }

    // Keyword Search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
      ];
    }

    // Rent Range Filter
    if (minRent || maxRent) {
      query.rent = {};
      if (minRent) query.rent.$gte = Number(minRent);
      if (maxRent) query.rent.$lte = Number(maxRent);
    }

    // Bedrooms & Bathrooms Filter
    if (bedrooms) {
      query.bedrooms = Number(bedrooms);
    }
    if (bathrooms) {
      query.bathrooms = Number(bathrooms);
    }

    // Property Type Filter
    if (propertyType) {
      query.propertyType = propertyType;
    }

    // Parking Filter
    if (parking !== undefined) {
      query.parking = parking === 'true';
    }

    // Furnished Status Filter
    if (furnished) {
      query.furnished = furnished;
    }

    // Availability Filter
    if (availability !== undefined) {
      query.availability = availability === 'true';
    }

    // Nearby Location Search (GeoJSON Coordinates)
    if (lat && lng) {
      const latFloat = parseFloat(lat);
      const lngFloat = parseFloat(lng);
      const radiusInMeters = parseFloat(radius) || 10000; // Default 10km

      if (!isNaN(latFloat) && !isNaN(lngFloat)) {
        query.locationPoint = {
          $nearSphere: {
            $geometry: {
              type: 'Point',
              coordinates: [lngFloat, latFloat], // longitude, latitude order
            },
            $maxDistance: radiusInMeters,
          },
        };
      }
    }

    const properties = await House.find(query)
      .populate('owner', 'name email phone profileImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property details
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res, next) => {
  try {
    const property = await House.findById(req.params.id).populate(
      'owner',
      'name email phone profileImage'
    );

    if (!property) {
      res.status(404);
      return next(new Error('Property listing not found'));
    }

    res.json({
      success: true,
      data: property,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a property listing
// @route   POST /api/properties
// @access  Private (Owner only)
const createProperty = async (req, res, next) => {
  try {
    const {
      title,
      description,
      rent,
      location,
      city,
      state,
      country,
      latitude,
      longitude,
      propertyType,
      bedrooms,
      bathrooms,
      parking,
      furnished,
      availability,
      area,
      amenities,
      ownerPhone,
      ownerEmail,
      status,
    } = req.body;

    // Retrieve file names uploaded by Multer
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const statusVal = status || 'Available';
    const availabilityVal = statusVal === 'Available';

    const newProperty = await House.create({
      title,
      description,
      rent: Number(rent),
      location,
      city,
      state: state || 'Telangana',
      country: country || 'India',
      latitude: Number(latitude) || 17.3850,
      longitude: Number(longitude) || 78.4867,
      propertyType,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      parking: parking === 'true' || parking === true,
      furnished,
      availability: availabilityVal,
      images,
      owner: req.user.id,
      area,
      amenities,
      ownerPhone,
      ownerEmail,
      status: statusVal,
    });

    res.status(201).json({
      success: true,
      message: 'Property listing created successfully',
      data: newProperty,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a property listing
// @route   PUT /api/properties/:id
// @access  Private (Owner only)
const updateProperty = async (req, res, next) => {
  try {
    let property = await House.findById(req.params.id);

    if (!property) {
      res.status(404);
      return next(new Error('Property listing not found'));
    }

    // Ensure user is property owner or admin
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      return next(new Error('User is not authorized to edit this listing'));
    }

    // Build update object
    const updateData = { ...req.body };

    // Format fields correctly if they are submitted
    if (updateData.rent !== undefined) updateData.rent = Number(updateData.rent);
    if (updateData.latitude !== undefined) updateData.latitude = Number(updateData.latitude);
    if (updateData.longitude !== undefined) updateData.longitude = Number(updateData.longitude);
    if (updateData.bedrooms !== undefined) updateData.bedrooms = Number(updateData.bedrooms);
    if (updateData.bathrooms !== undefined) updateData.bathrooms = Number(updateData.bathrooms);
    if (updateData.parking !== undefined) updateData.parking = updateData.parking === 'true' || updateData.parking === true;

    // Synchronize availability and status
    if (updateData.status !== undefined) {
      updateData.availability = updateData.status === 'Available';
    } else if (updateData.availability !== undefined) {
      updateData.availability = updateData.availability === 'true' || updateData.availability === true;
      updateData.status = updateData.availability ? 'Available' : 'Rented';
    }

    // Handle new image uploads if provided
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      // Combine with existing images if needed, or overwrite. Let's append them.
      updateData.images = [...property.images, ...newImages];
    }

    // Perform database update
    const updatedProperty = await House.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Property listing updated successfully',
      data: updatedProperty,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a property listing
// @route   DELETE /api/properties/:id
// @access  Private (Owner only)
const deleteProperty = async (req, res, next) => {
  try {
    const property = await House.findById(req.params.id);

    if (!property) {
      res.status(404);
      return next(new Error('Property listing not found'));
    }

    // Ensure user is property owner or admin
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      return next(new Error('User is not authorized to delete this listing'));
    }

    // Remove the house document
    await House.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Property listing deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};
