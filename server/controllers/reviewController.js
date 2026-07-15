const Review = require('../models/Review');
const House = require('../models/House');

// @desc    Submit a review and rating for a property
// @route   POST /api/reviews
// @access  Private (Tenant only)
const createReview = async (req, res, next) => {
  try {
    const { house, rating, comment } = req.body;

    // Check if house exists
    const targetHouse = await House.findById(house);
    if (!targetHouse) {
      res.status(404);
      return next(new Error('House property listing not found'));
    }

    // Ensure only tenants can submit reviews
    if (req.user.role !== 'tenant') {
      res.status(403);
      return next(new Error('Only tenants are authorized to write property reviews'));
    }

    // Ensure owners cannot review their own properties
    if (targetHouse.owner.toString() === req.user.id) {
      res.status(400);
      return next(new Error('Property owners cannot write reviews for their own listings'));
    }

    // Check if review already exists
    const existingReview = await Review.findOne({
      tenant: req.user.id,
      house,
    });

    if (existingReview) {
      res.status(400);
      return next(new Error('You have already submitted a review for this property'));
    }

    const review = await Review.create({
      tenant: req.user.id,
      house,
      rating: Number(rating),
      comment,
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a property
// @route   GET /api/reviews/:houseId
// @access  Public
const getReviewsForHouse = async (req, res, next) => {
  try {
    const reviews = await Review.find({ house: req.params.houseId })
      .populate('tenant', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getReviewsForHouse,
};
