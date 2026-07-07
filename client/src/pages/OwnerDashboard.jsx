import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  HiLocationMarker,
  HiPlus,
  HiTrash,
  HiPencilAlt,
  HiCheckCircle,
  HiXCircle,
  HiOutlineUserGroup,
  HiHome,
  HiClock,
  HiEye,
  HiTrendingUp,
} from 'react-icons/hi';
import { IoCalendarOutline } from 'react-icons/io5';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('properties');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Dialog delete confirm state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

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

  const fetchOwnerData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Fetch listings
      const propRes = await api.get(`/properties?owner=${user._id}`);
      if (propRes.success) {
        const myProps = propRes.data.filter((h) => h.owner && h.owner._id === user._id);
        setProperties(myProps);
      }

      // Fetch bookings requests
      const bookRes = await api.get('/bookings');
      if (bookRes.success) {
        setBookings(bookRes.data);
      }
    } catch (err) {
      setErrorMsg('Failed to sync owner dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnerData();
  }, [user]);

  const triggerDeleteProperty = (propertyId) => {
    setDeleteTargetId(propertyId);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setConfirmLoading(true);
      const res = await api.delete(`/properties/${deleteTargetId}`);
      if (res.success) {
        setProperties(properties.filter((p) => p._id !== deleteTargetId));
        setDialogOpen(false);
        fetchOwnerData();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete listing.');
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleUpdateBooking = async (bookingId, newStatus) => {
    try {
      const res = await api.put(`/bookings/${bookingId}`, { status: newStatus });
      if (res.success) {
        setBookings(
          bookings.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
        );
        fetchOwnerData(); // Refetch to update availability state if toggled
      }
    } catch (err) {
      alert(err.message || 'Failed to update booking status.');
    }
  };

  const handleStatusChange = async (propertyId, newStatus) => {
    try {
      const res = await api.put(`/properties/${propertyId}`, { status: newStatus });
      if (res.success) {
        setProperties(
          properties.map((p) => (p._id === propertyId ? { ...p, status: newStatus, availability: newStatus === 'Available' } : p))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update property status.');
    }
  };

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

  // Metrics calculations
  const totalProperties = properties.length;
  const activeListings = properties.filter((p) => p.availability).length;
  const pendingRequests = bookings.filter((b) => b.status === 'pending').length;
  const acceptedRequests = bookings.filter((b) => b.status === 'accepted').length;
  const completedRequests = bookings.filter((b) => b.status === 'completed').length;
  const mockViewsCount = totalProperties * 34 + 18; // Premium portfolio metrics simulation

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
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-gray-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-gray-900">Owner Dashboard</h1>
          <p className="text-sm text-brand-gray-500">Manage your rental properties and respond to visit bookings.</p>
        </div>
        <Link 
          to="/add-property" 
          className="bg-brand-accent hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-lg text-sm"
        >
          Add Property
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
          onClick={() => setActiveTab('properties')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'properties'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          My Properties ({properties.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'bookings'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          Rental Requests ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-1.5 ${
            activeTab === 'profile'
              ? 'border-brand-accent text-brand-accent'
              : 'border-transparent text-brand-gray-500 hover:text-brand-gray-700'
          }`}
        >
          Profile
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-xl border border-brand-gray-200 p-6">

        {/* Properties tab */}
        {activeTab === 'properties' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-brand-gray-900">My Properties</h2>
              <Link to="/add-property" className="bg-brand-accent hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors">
                Add Property
              </Link>
            </div>
            {properties.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-brand-gray-200 rounded-xl bg-brand-gray-50/50 p-6">
                <p className="text-brand-gray-700 font-medium text-sm">No properties added yet.</p>
                <p className="text-xs text-brand-gray-500 mt-1 mb-6">Click Add Property to publish your first rental listing.</p>
                <Link to="/add-property" className="bg-brand-accent hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg text-sm">
                  Add Property
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((house) => {
                  const mainImage =
                    house.images && house.images.length > 0
                      ? house.images[0].startsWith('http')
                        ? house.images[0]
                        : `http://localhost:5000${house.images[0]}`
                      : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=600&auto=format&fit=crop';

                  return (
                    <div
                      key={house._id}
                      className="border border-brand-gray-200 rounded-lg overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative h-40 bg-brand-gray-150">
                        <img src={mainImage} alt={house.title} className="h-full w-full object-cover" />
                        <div className="absolute right-2.5 top-2.5 rounded bg-white border border-brand-gray-200 text-brand-gray-750 px-2 py-0.5 text-xs font-semibold capitalize">
                          {house.status || 'Available'}
                        </div>
                        <div className="absolute left-2.5 bottom-2.5 rounded bg-brand-dark/80 px-2 py-1 text-xs font-semibold text-white">
                          ₹{house.rent.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-brand-gray-900 line-clamp-1 hover:text-brand-accent">
                            <Link to={`/properties/${house._id}`}>{house.title}</Link>
                          </h3>
                          <p className="text-xs text-brand-gray-500 mt-1 flex items-center gap-0.5">
                            <HiLocationMarker className="h-3.5 w-3.5 text-brand-gray-400" />
                            {house.location}, {house.city}
                          </p>

                          <div className="mt-3">
                            <label className="text-[10px] uppercase font-bold tracking-wider text-brand-gray-400 block mb-1">
                              Status
                            </label>
                            <select
                              value={house.status || 'Available'}
                              onChange={(e) => handleStatusChange(house._id, e.target.value)}
                              className="text-xs border border-brand-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-brand-accent w-full"
                            >
                              <option value="Available">Available</option>
                              <option value="Reserved">Reserved</option>
                              <option value="Rented">Rented</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex gap-3 mt-4 pt-3 border-t border-brand-gray-100 justify-end items-center">
                          <Link
                            to={`/properties/${house._id}`}
                            className="text-xs font-semibold text-brand-gray-500 hover:underline mr-auto"
                          >
                            View Details
                          </Link>
                          <Link
                            to={`/edit-property/${house._id}`}
                            className="text-xs font-semibold text-brand-accent hover:underline"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => triggerDeleteProperty(house._id)}
                            className="text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Rental Requests tab */}
        {activeTab === 'bookings' && (
          <div className="overflow-x-auto">
            {bookings.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-brand-gray-500 text-sm">No rental requests received yet.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm text-brand-gray-600">
                <thead className="bg-brand-gray-50 text-xs font-bold uppercase tracking-wider text-brand-gray-500 border-b border-brand-gray-200">
                  <tr>
                    <th className="px-6 py-3">Property</th>
                    <th className="px-6 py-3">Tenant Info</th>
                    <th className="px-6 py-3">Request Date</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-200">
                  {bookings.map((booking) => {
                    const tenant = booking.tenant;
                    const house = booking.house;
                    if (!house || !tenant) return null;

                    return (
                      <tr key={booking._id} className="hover:bg-brand-gray-50/50">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-brand-gray-800 line-clamp-1">{house.title}</div>
                          <div className="text-xs text-brand-gray-400 capitalize">₹{house.rent.toLocaleString('en-IN')}/mo</div>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <div className="font-semibold text-brand-gray-800 capitalize">{tenant.name}</div>
                          <div>Tel: {tenant.phone}</div>
                          <div>Email: {tenant.email}</div>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-brand-gray-700">
                          {new Date(booking.createdAt || booking.bookingDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getStatusClass(booking.status)}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {booking.status === 'pending' && (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleUpdateBooking(booking._id, 'accepted')}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded text-xs"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleUpdateBooking(booking._id, 'rejected')}
                                className="bg-red-650 hover:bg-red-750 text-white font-bold px-2.5 py-1 rounded text-xs"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                          {booking.status === 'accepted' && (
                            <button
                              onClick={() => handleUpdateBooking(booking._id, 'completed')}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2.5 py-1 rounded text-xs"
                            >
                              Complete Lease
                            </button>
                          )}
                          {['rejected', 'completed'].includes(booking.status) && (
                            <span className="text-xs text-brand-gray-400 italic">Archived</span>
                          )}
                        </td>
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
              <h3 className="text-base font-bold text-brand-gray-900">Owner Internship Profile</h3>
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

      {/* Confirmation Dialog delete */}
      <ConfirmDialog
        isOpen={dialogOpen}
        title="Delete Rental Ad Listing"
        message="Are you sure you want to delete this listing permanently? All bookings associated with this property will remain in historical database files."
        confirmLabel={confirmLoading ? 'Deleting...' : 'Delete Permanently'}
        type="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDialogOpen(false)}
      />
    </div>
  );
};

export default OwnerDashboard;
