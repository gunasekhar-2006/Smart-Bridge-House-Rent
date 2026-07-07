const Booking = require('../models/Booking');
const House = require('../models/House');

// @desc    Create a booking request
// @route   POST /api/bookings
// @access  Private (Tenant only)
const createBooking = async (req, res, next) => {
  try {
    const { house, bookingDate } = req.body;

    // Check if house exists and is available
    const targetHouse = await House.findById(house);
    if (!targetHouse) {
      res.status(404);
      return next(new Error('House property not found'));
    }

    if (!targetHouse.availability || targetHouse.status === 'Reserved' || targetHouse.status === 'Rented') {
      res.status(400);
      return next(new Error('Property is currently not available for requests'));
    }

    // Prevent owners from booking their own property
    if (targetHouse.owner.toString() === req.user.id) {
      res.status(400);
      return next(new Error('Property owners cannot request bookings on their own listings'));
    }

    // Check if tenant already has a pending booking request for this house
    const existingBooking = await Booking.findOne({
      tenant: req.user.id,
      house,
      status: 'pending',
    });

    if (existingBooking) {
      res.status(400);
      return next(new Error('You already have a pending booking request for this property'));
    }

    const booking = await Booking.create({
      tenant: req.user.id,
      house,
      owner: targetHouse.owner,
      bookingDate: bookingDate || new Date(),
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Booking request sent successfully',
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking requests
// @route   GET /api/bookings
// @access  Private (Tenants and Owners)
const getBookings = async (req, res, next) => {
  try {
    let bookings;

    if (req.user.role === 'owner') {
      // Find properties owned by this owner
      const myHouses = await House.find({ owner: req.user.id });
      const houseIds = myHouses.map((h) => h._id);

      // Find bookings for these properties
      bookings = await Booking.find({ house: { $in: houseIds } })
        .populate('tenant', 'name email phone profileImage')
        .populate('house')
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'tenant') {
      // Find bookings requested by this tenant
      bookings = await Booking.find({ tenant: req.user.id })
        .populate('house')
        .populate({
          path: 'house',
          populate: {
            path: 'owner',
            select: 'name email phone',
          },
        })
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'admin') {
      // Admins get everything
      bookings = await Booking.find({})
        .populate('tenant', 'name email phone')
        .populate('house')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking request status
// @route   PUT /api/bookings/:id
// @access  Private (Owner only)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const statusNormalized = status ? status.toLowerCase() : '';

    if (!['pending', 'accepted', 'rejected', 'completed'].includes(statusNormalized)) {
      res.status(400);
      return next(new Error('Invalid booking status'));
    }

    const booking = await Booking.findById(req.params.id).populate('house');

    if (!booking) {
      res.status(404);
      return next(new Error('Booking request not found'));
    }

    // Ensure the requester is the owner of the house associated with this booking
    if (
      booking.house.owner.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      return next(new Error('Unauthorized, you are not the owner of this property'));
    }

    // Update status
    booking.status = statusNormalized;

    // Optional: If booking is accepted, toggle property availability and set status to Reserved
    if (statusNormalized === 'accepted') {
      await House.findByIdAndUpdate(booking.house._id, { availability: false, status: 'Reserved' });
    } else if (statusNormalized === 'completed' || statusNormalized === 'rejected') {
      // Re-enable availability if needed, only if the house was not rented manually
      const currentHouse = await House.findById(booking.house._id);
      if (currentHouse && currentHouse.status !== 'Rented') {
        await House.findByIdAndUpdate(booking.house._id, { availability: true, status: 'Available' });
      }
    }

    await booking.save();

    res.json({
      success: true,
      message: `Request status updated to ${statusNormalized}`,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getBookings,
  updateBookingStatus,
};
