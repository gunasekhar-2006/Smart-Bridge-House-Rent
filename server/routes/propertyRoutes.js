const express = require('express');
const router = express.Router();
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
} = require('../controllers/propertyController');
const { validateHouse } = require('../middleware/validators');
const { protect, authorize } = require('../middleware/authGuard');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getProperties);
router.get('/:id', getPropertyById);

// Protected routes (Owner / Admin only)
router.post(
  '/',
  protect,
  authorize('owner', 'admin'),
  upload.array('images', 5), // accept up to 5 files
  validateHouse,
  createProperty
);

router.put(
  '/:id',
  protect,
  authorize('owner', 'admin'),
  upload.array('images', 5),
  updateProperty
);

router.delete('/:id', protect, authorize('owner', 'admin'), deleteProperty);

module.exports = router;
