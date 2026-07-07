import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { HiLocationMarker, HiOutlineHome, HiHeart, HiClipboardList, HiUser } from 'react-icons/hi';

const TenantDashboard = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('wishlist');
  const [errorMsg, setErrorMsg] = useState('');

  // Profile states
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileAddress, setProfileAddress] = useState(user?.address || '');
  const [profileEditMode, setProfileEditMode] = useState(false);
  const [profileSaveLoading, setProfileSaveLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfileEmail(user.email || '');
      setProfileAddress(user.address || '');
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setProfileSaveLoading(true);

    try {
      const res = await updateProfile({
        name: profileName,
        phone: profilePhone,
        email: profileEmail,
        address: profileAddress,
      });

      if (res.success) {
        setProfileSuccess('Profile updated successfully!');
        setProfileEditMode(false);
      } else {
        setProfileError(res.message || 'Failed to update profile.');
      }
    } catch (err) {
      setProfileError(err.message || 'An error occurred while updating profile.');
    } finally {
      setProfileSaveLoading(false);
    }
  };

  const fetchTenantData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Fetch Favorites
      const favRes = await api.get('/favorites');
      if (favRes.success) {
        setFavorites(favRes.data);
      }

      // Fetch Bookings list
      const bookRes = await api.get('/bookings');
      if (bookRes.success) {
        setBookings(bookRes.data);
      }
    } catch (err) {
      setErrorMsg('Failed to sync tenant dashboard details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantData();
  }, [user]);

  const handleRemoveFavorite = async (houseId) => {
    try {
      const res = await api.delete(`/favorites/${houseId}`);
      if (res.success) {
        setFavorites(favorites.filter((fav) => fav.house._id !== houseId));
      }
    } catch (err) {
      alert('Failed to remove property from wishlist.');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-gray-900">Tenant Dashboard</h1>
          <p className="text-sm text-brand-gray-500">Manage your bookings, wishlist, and student profile.</p>
        </div>
        <Link
          to="/"
          className="bg-brand-accent hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-lg text-sm"
        >
          Browse Houses
        </Link>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {errorMsg}
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex gap-4 border-b border-brand-gray-200">
        <button
          onClick={() => setActiveTab('wishlist')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'wishlist'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          <HiHeart className="h-4 w-4" />
          Saved Properties ({favorites.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'bookings'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          <HiClipboardList className="h-4 w-4" />
          My Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'profile'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          <HiUser className="h-4 w-4" />
          Profile
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl border border-brand-gray-200 p-6">
        
        {/* Saved Properties Tab */}
        {activeTab === 'wishlist' && (
          <div>
            {favorites.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-brand-gray-500 text-sm">No saved properties yet.</p>
                <Link to="/" className="text-brand-accent font-semibold text-sm hover:underline mt-2 inline-block">
                  Go find houses &rarr;
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((fav) => {
                  const house = fav.house;
                  if (!house) return null;
                  const mainImage = house.images && house.images.length > 0
                    ? house.images[0].startsWith('http')
                      ? house.images[0]
                      : `http://localhost:5000${house.images[0]}`
                    : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=400&auto=format&fit=crop';

                  return (
                    <div key={fav._id} className="border border-brand-gray-200 rounded-lg overflow-hidden flex flex-col justify-between">
                      <div className="relative h-40 bg-brand-gray-150">
                        <img src={mainImage} alt={house.title} className="h-full w-full object-cover" />
                        {house.availability && (
                          <span className="absolute right-2.5 top-2.5 bg-emerald-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
                            Available Now
                          </span>
                        )}
                        <div className="absolute left-2.5 bottom-2.5 bg-brand-dark/80 text-white text-xs font-semibold px-2 py-1 rounded">
                          ₹{house.rent.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-brand-gray-900 text-sm line-clamp-1">{house.title}</h4>
                          <p className="text-xs text-brand-gray-500 mt-1 flex items-center gap-0.5">
                            <HiLocationMarker className="h-3.5 w-3.5 text-brand-gray-400" />
                            {house.city}
                          </p>
                        </div>
                        <div className="flex gap-2 mt-4 pt-3 border-t border-brand-gray-100 justify-end">
                          <button
                            onClick={() => handleRemoveFavorite(house._id)}
                            className="text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            Remove
                          </button>
                          <Link
                            to={`/properties/${house._id}`}
                            className="text-xs font-semibold text-brand-accent hover:underline"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* My Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="overflow-x-auto">
            {bookings.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-brand-gray-500 text-sm">No rental requests submitted yet.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm text-brand-gray-600">
                <thead className="bg-brand-gray-50 text-xs font-bold uppercase tracking-wider text-brand-gray-500 border-b border-brand-gray-200">
                  <tr>
                    <th className="px-6 py-3">Property</th>
                    <th className="px-6 py-3">City</th>
                    <th className="px-6 py-3">Request Date</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Owner Contact</th>
                    <th className="px-6 py-3">Rent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-200">
                  {bookings.map((booking) => {
                    const house = booking.house;
                    if (!house) return null;

                    return (
                      <tr key={booking._id} className="hover:bg-brand-gray-50/50">
                        <td className="px-6 py-4">
                          <Link to={`/properties/${house._id}`} className="font-semibold text-brand-accent hover:underline">
                            {house.title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 capitalize">{house.city}</td>
                        <td className="px-6 py-4">{new Date(booking.createdAt || booking.bookingDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getStatusClass(booking.status)}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          {(booking.status === 'accepted' || booking.status === 'completed') && house.owner ? (
                            <div>
                              <div className="font-semibold text-brand-gray-800 capitalize">{house.owner.name}</div>
                              <div>Phone: {house.ownerPhone || house.owner.phone}</div>
                              <div>Email: {house.ownerEmail || house.owner.email}</div>
                            </div>
                          ) : (
                            <span className="text-brand-gray-400 italic">Unlocks when Accepted</span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-semibold">₹{house.rent.toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="max-w-md space-y-6">
            <div className="border-b border-brand-gray-200 pb-3">
              <h3 className="text-base font-bold text-brand-gray-900">Student Internship Profile</h3>
              <p className="text-xs text-brand-gray-400">View and manage your internship profile details.</p>
            </div>

            {profileSuccess && (
              <div className="rounded-xl bg-green-50 p-4 text-xs text-brand-success border border-emerald-200">
                {profileSuccess}
              </div>
            )}

            {profileError && (
              <div className="rounded-xl bg-red-50 p-4 text-xs text-red-650 border border-red-200">
                {profileError}
              </div>
            )}

            {!profileEditMode ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <span className="font-semibold text-brand-gray-500">Name:</span>
                  <span className="col-span-2 text-brand-gray-800 capitalize">{user?.name}</span>

                  <span className="font-semibold text-brand-gray-500">Email Address:</span>
                  <span className="col-span-2 text-brand-gray-800">{user?.email}</span>

                  <span className="font-semibold text-brand-gray-500">Phone Number:</span>
                  <span className="col-span-2 text-brand-gray-800">{user?.phone || 'Not Provided'}</span>

                  <span className="font-semibold text-brand-gray-500">Address:</span>
                  <span className="col-span-2 text-brand-gray-800">{user?.address || 'Not Provided'}</span>

                  <span className="font-semibold text-brand-gray-500">Account Role:</span>
                  <span className="col-span-2 text-brand-gray-800 capitalize">{user?.role}</span>
                </div>
                <button
                  onClick={() => setProfileEditMode(true)}
                  className="btn-secondary w-full py-2 text-sm font-semibold"
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-gray-500 uppercase tracking-wider mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-xl border border-brand-gray-300 p-2.5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-gray-500 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full rounded-xl border border-brand-gray-300 p-2.5 text-sm focus:outline-none bg-gray-50"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-gray-500 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full rounded-xl border border-brand-gray-300 p-2.5 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-gray-500 uppercase tracking-wider mb-1">
                    Address
                  </label>
                  <textarea
                    rows="3"
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    placeholder="Enter your full address..."
                    className="w-full rounded-xl border border-brand-gray-300 p-2.5 text-sm focus:outline-none resize-none"
                  ></textarea>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={profileSaveLoading}
                    className="btn-primary flex-1 py-2 text-sm font-semibold"
                  >
                    {profileSaveLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileEditMode(false);
                      setProfileName(user?.name || '');
                      setProfilePhone(user?.phone || '');
                      setProfileEmail(user?.email || '');
                      setProfileAddress(user?.address || '');
                      setProfileSuccess('');
                      setProfileError('');
                    }}
                    className="btn-secondary flex-1 py-2 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default TenantDashboard;
