const Favorite = require('../models/Favorite');
const House = require('../models/House');

// @desc    Add a property to favorites
// @route   POST /api/favorites
// @access  Private (Tenant only)
const addFavorite = async (req, res, next) => {
  try {
    const { house } = req.body;

    if (!house) {
      res.status(400);
      return next(new Error('House ID is required'));
    }

    // Check if property exists
    const property = await House.findById(house);
    if (!property) {
      res.status(404);
      return next(new Error('Property listing not found'));
    }

    // Check if duplicate favorite exists
    const existingFav = await Favorite.findOne({
      tenant: req.user.id,
      house,
    });

    if (existingFav) {
      return res.status(200).json({
        success: true,
        message: 'Property is already in your favorites',
        data: existingFav,
      });
    }

    const favorite = await Favorite.create({
      tenant: req.user.id,
      house,
    });

    res.status(201).json({
      success: true,
      message: 'Property added to favorites successfully',
      data: favorite,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a property from favorites (supports house ID or favorite ID)
// @route   DELETE /api/favorites/:id
// @access  Private (Tenant only)
const removeFavorite = async (req, res, next) => {
  try {
    const identifier = req.params.id;

    // Try finding by house ID first, fallback to favorite ID
    let favorite = await Favorite.findOne({
      tenant: req.user.id,
      house: identifier,
    });

    if (!favorite) {
      favorite = await Favorite.findOne({
        _id: identifier,
        tenant: req.user.id,
      });
    }

    if (!favorite) {
      res.status(404);
      return next(new Error('Favorite entry not found'));
    }

    await Favorite.findByIdAndDelete(favorite._id);

    res.json({
      success: true,
      message: 'Property removed from favorites successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current tenant's favorites
// @route   GET /api/favorites
// @access  Private (Tenant only)
const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ tenant: req.user.id })
      .populate({
        path: 'house',
        populate: {
          path: 'owner',
          select: 'name email phone',
        },
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: favorites.length,
      data: favorites,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  getFavorites,
};
