const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    house: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'House',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate favorites by the same tenant
FavoriteSchema.index({ tenant: 1, house: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', FavoriteSchema);
