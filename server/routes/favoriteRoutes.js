const express = require('express');
const router = express.Router();
const {
  addFavorite,
  removeFavorite,
  getFavorites,
} = require('../controllers/favoriteController');
const { protect, authorize } = require('../middleware/authGuard');

router.use(protect);
router.use(authorize('tenant', 'admin')); // Only tenants or admins manage wishlists

router.post('/', addFavorite);
router.delete('/:id', removeFavorite);
router.get('/', getFavorites);

module.exports = router;
