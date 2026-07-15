const express = require('express');
const router = express.Router();
const { createReview, getReviewsForHouse } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authGuard');

// Public route to get reviews of a house
router.get('/:houseId', getReviewsForHouse);

// Private tenant-only route to post a review
router.post('/', protect, authorize('tenant'), createReview);

module.exports = router;
