const { check, validationResult } = require('express-validator');

// Helper to return validation errors if any exist
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map((err) => `${err.path}: ${err.msg}`),
    });
  }
  next();
};

const validateRegister = [
  check('name', 'Name is required').notEmpty().trim(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('phone', 'Phone number is required').notEmpty().trim(),
  check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
  check('role', 'Role must be either tenant or owner')
    .optional()
    .isIn(['tenant', 'owner']),
  handleValidationErrors,
];

const validateLogin = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists(),
  handleValidationErrors,
];

const validateHouse = [
  check('title', 'Title is required').notEmpty().trim(),
  check('description', 'Description is required').notEmpty().trim(),
  check('rent', 'Rent must be a positive number').isNumeric().custom((val) => val >= 0),
  check('location', 'Location address is required').notEmpty().trim(),
  check('city', 'City is required').notEmpty().trim(),
  check('state', 'State is required').notEmpty().trim(),
  check('country', 'Country is required').notEmpty().trim(),
  check('latitude', 'Latitude must be a valid coordinate coordinate').isFloat({ min: -90, max: 90 }),
  check('longitude', 'Longitude must be a valid coordinate coordinate').isFloat({ min: -180, max: 180 }),
  check('propertyType', 'Property type must be house, apartment, studio, or villa').isIn([
    'house',
    'apartment',
    'studio',
    'villa',
  ]),
  check('bedrooms', 'Bedrooms count must be a non-negative integer').isInt({ min: 0 }),
  check('bathrooms', 'Bathrooms count must be a non-negative integer').isInt({ min: 0 }),
  check('parking', 'Parking must be a boolean').optional().isBoolean(),
  check('furnished', 'Furnished state must be unfurnished, semi-furnished, or fully-furnished').isIn([
    'unfurnished',
    'semi-furnished',
    'fully-furnished',
  ]),
  handleValidationErrors,
];

const validateBooking = [
  check('house', 'House ID must be a valid mongo ID').isMongoId(),
  check('bookingDate', 'Booking date must be a valid future date')
    .isISO8601()
    .toDate()
    .custom((val) => val > new Date()),
  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateHouse,
  validateBooking,
};
