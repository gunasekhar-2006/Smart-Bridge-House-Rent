import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import { HiLocationMarker, HiTrash, HiCalendar } from 'react-icons/hi';
import { IoBedOutline } from 'react-icons/io5';

const Favorites = () => {
  const navigate = useNavigate();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Confirm dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [targetId, setTargetId] = useState(null); // Favorite ID or House ID
  const [dialogType, setDialogType] = useState('delete'); // 'delete' or 'book'
  const [bookingDate, setBookingDate] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/favorites');
      if (res.success) {
        setFavorites(res.data);
      }
    } catch (err) {
      setErrorMsg('Failed to load favorites wishlist.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const triggerRemoveFavorite = (favoriteHouseId) => {
    setTargetId(favoriteHouseId);
    setDialogType('delete');
    setDialogOpen(true);
  };

  const confirmRemoveFavorite = async () => {
    try {
      setActionLoading(true);
      const res = await api.delete(`/favorites/${targetId}`);
      if (res.success) {
        setFavorites(favorites.filter((fav) => fav.house._id !== targetId));
        setDialogOpen(false);
      }
    } catch (err) {
      alert('Failed to remove property from wishlist.');
    } finally {
      setActionLoading(false);
    }
  };

  const triggerQuickBooking = (houseId) => {
    setTargetId(houseId);
    setDialogType('book');
    setDialogOpen(true);
  };

  const confirmQuickBooking = async () => {
    try {
      setActionLoading(true);
      const res = await api.post('/bookings', {
        house: targetId,
        bookingDate: new Date(Date.now() + 86400000).toISOString(),
      });

      if (res.success) {
        alert('Rental request sent successfully. The owner will review your request.');
        setDialogOpen(false);
        fetchFavorites(); // Refresh wishlist
      }
    } catch (err) {
      alert(err.message || 'Failed to submit rental request.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-brand-light">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-accent border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-brand-gray-900 mb-2">Saved Properties</h1>
        <p className="text-sm text-brand-gray-500">Properties you have saved for easy review and rental requests.</p>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {errorMsg}
        </div>
      )}

      {favorites.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-brand-gray-250 p-12 text-center bg-white shadow-sm max-w-xl mx-auto">
          <h3 className="text-lg font-bold text-brand-gray-900">No saved properties</h3>
          <p className="mt-1 text-sm text-brand-gray-500">
            Browse rental listings on the home page and save your favorite properties.
          </p>
          <Link to="/" className="btn-primary mt-6 inline-block text-sm">
            Browse Rentals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((fav) => {
            const house = fav.house;
            if (!house) return null;

            const mainImage =
              house.images && house.images.length > 0
                ? house.images[0].startsWith('http')
                  ? house.images[0]
                  : `http://localhost:5000${house.images[0]}`
                : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=600&auto=format&fit=crop';

            return (
              <div
                key={fav._id}
                className="bg-white rounded-xl border border-brand-gray-200 flex flex-col overflow-hidden"
              >
                <div className="relative h-48 w-full bg-brand-gray-100">
                  <img
                    src={mainImage}
                    alt={house.title}
                    className="h-full w-full object-cover"
                  />

                  {house.availability && (
                    <span className="absolute left-3 top-3 bg-emerald-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
                      Available Now
                    </span>
                  )}

                  {/* Remove Wishlist Button */}
                  <button
                    onClick={() => triggerRemoveFavorite(house._id)}
                    className="absolute right-3 top-3 rounded-full p-1.5 bg-white/90 hover:bg-white text-red-500 shadow-sm flex items-center justify-center"
                    title="Remove from favorites"
                  >
                    <HiTrash className="h-4.5 w-4.5" />
                  </button>

                  <div className="absolute left-3 bottom-3 rounded bg-brand-dark/80 px-2.5 py-1 text-sm font-semibold text-white">
                    ₹{house.rent.toLocaleString('en-IN')} / mo
                  </div>
                </div>

                <div className="p-4 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-brand-accent uppercase tracking-wider block">
                      {house.propertyType} • {house.furnished.replace('-', ' ')}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-brand-gray-900 leading-snug line-clamp-1 hover:text-brand-accent">
                      <Link to={`/properties/${house._id}`}>{house.title}</Link>
                    </h3>
                    <p className="mt-1 text-xs text-brand-gray-500 flex items-center gap-0.5">
                      <HiLocationMarker className="h-3.5 w-3.5 text-brand-gray-400" />
                      {house.location}, {house.city}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-brand-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-brand-gray-500 font-medium">
                      <span>{house.bedrooms} BHK</span>
                      <span>{house.bathrooms} Bath</span>
                    </div>

                    <div className="flex gap-1.5">
                      {house.availability && (
                        <button
                          onClick={() => triggerQuickBooking(house._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
                        >
                          <HiCalendar className="h-3.5 w-3.5" /> Book
                        </button>
                      )}
                      <Link
                        to={`/properties/${house._id}`}
                        className="bg-brand-gray-100 hover:bg-brand-gray-250 text-brand-gray-700 border border-brand-gray-300 font-semibold px-3 py-1.5 rounded-lg text-xs"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modals Dialog */}
      <ConfirmDialog
        isOpen={dialogOpen}
        title={dialogType === 'delete' ? 'Remove Saved Property' : 'Send Rental Request'}
        message={
          dialogType === 'delete'
            ? 'Are you sure you want to remove this property listing from your saved favorites list?'
            : 'Do you want to send a rental request to this property owner?'
        }
        confirmLabel={
          actionLoading
            ? 'Processing...'
            : dialogType === 'delete'
            ? 'Remove'
            : 'Send Request'
        }
        type={dialogType === 'delete' ? 'danger' : 'success'}
        onConfirm={dialogType === 'delete' ? confirmRemoveFavorite : confirmQuickBooking}
        onCancel={() => setDialogOpen(false)}
      />
    </div>
  );
};

export default Favorites;
