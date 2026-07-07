const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { validateBooking } = require('../middleware/validators');
const { protect, authorize } = require('../middleware/authGuard');

router.use(protect); // All booking routes require token authentication

// Tenant only route to request bookings
router.post('/', authorize('tenant'), validateBooking, createBooking);

// Tenant or Owner route to check booking requests lists
router.get('/', getBookings);

// Owner only route to update booking status
router.put('/:id', authorize('owner', 'admin'), updateBookingStatus);

module.exports = router;
