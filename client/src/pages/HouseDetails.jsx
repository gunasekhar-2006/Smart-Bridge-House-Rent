import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  HiLocationMarker,
  HiPhone,
  HiMail,
  HiStar,
  HiHeart,
  HiShare,
  HiOutlineChevronRight,
  HiShieldCheck,
} from 'react-icons/hi';
import { IoBedOutline, IoCalendarOutline, IoChevronForward } from 'react-icons/io5';

const HouseDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [house, setHouse] = useState(null);
  const [similarProps, setSimilarProps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Favorites wishlist check
  const [isFavorited, setIsFavorited] = useState(false);

  // Booking states
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Share tooltip state
  const [copied, setCopied] = useState(false);

  // Rental Request check
  const [isRequestAccepted, setIsRequestAccepted] = useState(false);
  const [hasSubmittedRequest, setHasSubmittedRequest] = useState(false);
  const [requestStatus, setRequestStatus] = useState('');

  const fetchHouseData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      
      // Fetch property details
      const houseRes = await api.get(`/properties/${id}`);
      if (houseRes.success) {
        setHouse(houseRes.data);
        
        // Fetch similar properties in the same city
        const cityParam = houseRes.data.city;
        const similarRes = await api.get(`/properties?city=${cityParam}`);
        if (similarRes.success) {
          // Filter out current property
          const filtered = similarRes.data.filter((p) => p._id !== id).slice(0, 3);
          setSimilarProps(filtered);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch property details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/${id}`);
      if (res.success) {
        setReviews(res.data);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const checkWishlistStatus = async () => {
    if (user && user.role === 'tenant') {
      try {
        const res = await api.get('/favorites');
        if (res.success) {
          const isSaved = res.data.some((fav) => fav.house._id === id);
          setIsFavorited(isSaved);
        }
      } catch (err) {
        console.error('Error checking wishlist status:', err);
      }
    }
  };

  const checkRequestStatus = async () => {
    if (!user || user.role !== 'tenant') return;
    try {
      const res = await api.get('/bookings');
      if (res.success) {
        // Find if there is a request for this house
        const myRequest = res.data.find((b) => b.house && (b.house._id === id || b.house === id));
        if (myRequest) {
          setHasSubmittedRequest(true);
          setRequestStatus(myRequest.status);
          setIsRequestAccepted(myRequest.status === 'accepted' || myRequest.status === 'completed');
        }
      }
    } catch (err) {
      console.error('Failed to fetch booking request status:', err);
    }
  };

  useEffect(() => {
    fetchHouseData();
    checkWishlistStatus();
    checkRequestStatus();
  }, [id, user]);

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFavoriteToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'tenant') {
      alert('Only tenants can save favorites.');
      return;
    }

    try {
      if (isFavorited) {
        const res = await api.delete(`/favorites/${id}`);
        if (res.success) {
          setIsFavorited(false);
        }
      } else {
        const res = await api.post('/favorites', { house: id });
        if (res.success) {
          setIsFavorited(true);
        }
      }
    } catch (err) {
      console.error('Error toggling wishlist item:', err);
    }
  };

  const handleBookingClick = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    setBookingError('');
    setBookingSuccess('');
    setBookingLoading(true);

    try {
      const res = await api.post('/bookings', {
        house: id,
        bookingDate: new Date(Date.now() + 86400000).toISOString(),
      });

      if (res.success) {
        setBookingSuccess('Rental request sent successfully. The owner will review your request.');
        setBookingModalOpen(false);
        // Refresh details to update availability status if accepted instantly
        fetchHouseData();
      }
    } catch (err) {
      setBookingError(err.message || 'Failed to submit rental request.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-brand-light">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-accent border-t-transparent"></div>
      </div>
    );
  }

  if (errorMsg || !house) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-brand-gray-200 bg-white p-8 shadow-premium">
          <h2 className="text-xl font-bold text-red-600">Error Loading Property</h2>
          <p className="mt-2 text-sm text-brand-gray-600">{errorMsg || 'Listing not found.'}</p>
          <Link to="/" className="btn-primary mt-6 inline-block text-sm">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const mainImage =
    house.images && house.images.length > 0
      ? house.images[0].startsWith('http')
        ? house.images[0]
        : `http://localhost:5000${house.images[0]}`
      : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=800&auto=format&fit=crop';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      
      {/* breadcrumb */}
      <div className="text-sm text-brand-gray-500 mb-6 flex items-center gap-1.5 font-medium">
        <Link to="/" className="hover:text-brand-accent transition-colors">Home</Link>
        <HiOutlineChevronRight className="h-4 w-4" />
        <span className="capitalize">{house.city}</span>
        <HiOutlineChevronRight className="h-4 w-4" />
        <span className="text-brand-gray-800 line-clamp-1">{house.title}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Header row details */}
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-accent border border-blue-200">
                  {house.propertyType} • {house.furnished.replace('-', ' ')}
                </span>
                <h1 className="text-3xl font-extrabold text-brand-gray-900 mt-3 leading-tight">
                  {house.title}
                </h1>
                <p className="mt-2 text-sm text-brand-gray-500 flex items-center gap-1">
                  <HiLocationMarker className="h-5 w-5 text-brand-gray-400 flex-shrink-0" />
                  {house.location}, {house.city}, {house.state}, {house.country}
                </p>
              </div>

              {/* Utility Quick action toggles */}
              <div className="flex gap-2">
                <button
                  onClick={handleShareClick}
                  className="relative rounded-xl p-3 border border-brand-gray-200 hover:bg-brand-gray-50 text-brand-gray-700 transition-all flex items-center justify-center"
                  title="Share Property"
                >
                  <HiShare className="h-5 w-5" />
                  {copied && (
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 rounded bg-brand-dark px-2 py-1 text-xs text-white shadow-md">
                      Copied!
                    </span>
                  )}
                </button>

                {(!user || user.role === 'tenant') && (
                  <button
                    onClick={handleFavoriteToggle}
                    className="rounded-xl p-3 border border-brand-gray-200 hover:bg-brand-gray-50 transition-all flex items-center justify-center"
                    title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
                  >
                    <HiHeart className={`h-5 w-5 ${isFavorited ? 'text-red-500 fill-current' : 'text-brand-gray-500'}`} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Photo Gallery Frame */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-premium border border-brand-gray-100">
            <img src={mainImage} alt={house.title} className="h-96 w-full object-cover" />
            
            {house.images && house.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 p-3 border-t border-brand-gray-100 bg-brand-gray-50">
                {house.images.slice(1, 5).map((img, index) => {
                  const subImage = img.startsWith('http') ? img : `http://localhost:5000${img}`;
                  return (
                    <div key={index} className="h-20 overflow-hidden rounded-lg bg-white border border-brand-gray-200">
                      <img
                        src={subImage}
                        alt={`${house.title}-${index}`}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Core Info details Card */}
          <div className="rounded-2xl bg-white p-6 shadow-premium border border-brand-gray-100 space-y-6">
            <div className="flex justify-between items-center border-b border-brand-gray-100 pb-4">
              <h2 className="text-xl font-bold text-brand-gray-900">Details & Features</h2>
              <div className="text-right">
                <span className="text-2xl font-black text-brand-accent">₹{house.rent.toLocaleString('en-IN')}</span>
                <span className="block text-xs font-semibold text-brand-gray-450">per month</span>
              </div>
            </div>

            {/* Grid Amenities metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-brand-gray-700">
              <div className="flex flex-col justify-center items-center p-3.5 rounded-xl bg-brand-gray-50 border border-brand-gray-100 text-center">
                <IoBedOutline className="h-6 w-6 text-brand-accent mb-1" />
                <span className="text-sm font-semibold">{house.bedrooms} {house.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}</span>
              </div>
              <div className="flex flex-col justify-center items-center p-3.5 rounded-xl bg-brand-gray-50 border border-brand-gray-100 text-center">
                <span className="text-sm font-semibold">{house.bathrooms} {house.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}</span>
              </div>
              <div className="flex flex-col justify-center items-center p-3.5 rounded-xl bg-brand-gray-50 border border-brand-gray-100 text-center">
                <span className="text-sm font-semibold">{house.parking ? 'Available' : 'None'}</span>
                <span className="text-xs text-brand-gray-400">Parking space</span>
              </div>
              <div className="flex flex-col justify-center items-center p-3.5 rounded-xl bg-brand-gray-50 border border-brand-gray-100 text-center">
                <span className="text-sm font-semibold capitalize">{house.furnished.replace('-', ' ')}</span>
                <span className="text-xs text-brand-gray-400">Furnishing State</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-lg font-bold text-brand-gray-900">Property Description</h3>
              <p className="text-sm text-brand-gray-600 leading-relaxed whitespace-pre-line">
                {house.description}
              </p>
            </div>
            
            {/* Security checklist standard */}
            <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-200/50 flex gap-3 text-sm text-brand-gray-600">
              <HiShieldCheck className="h-6 w-6 text-brand-success flex-shrink-0" />
              <div>
                <span className="font-semibold text-brand-gray-900">HouseHunt verified owner guarantee</span>
                <p className="text-xs text-brand-gray-500 mt-0.5">We check owner credentials and telephone coordinates mapping checks for all properties published on our marketplace.</p>
              </div>
            </div>
          </div>

          {/* Map Location placeholder */}
          <div className="rounded-2xl bg-white p-6 shadow-premium border border-brand-gray-100">
            <h3 className="text-lg font-bold text-brand-gray-900 mb-2">Listing Map Coordinates</h3>
            <p className="text-xs text-brand-gray-400 mb-4">Located dynamically in {house.city}, {house.state}. Ready for API key map rendering.</p>
            <div className="relative h-60 w-full overflow-hidden rounded-xl bg-brand-gray-50 border border-brand-gray-200 flex flex-col justify-center items-center text-center p-4">
              <HiLocationMarker className="h-10 w-10 text-brand-accent animate-bounce mb-2" />
              <span className="text-sm font-semibold text-brand-gray-700">Geospatial Coordinates Map Pin</span>
              <span className="text-xs text-brand-gray-500 mt-1">
                Latitude: {house.latitude} • Longitude: {house.longitude}
              </span>
              <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-white/95 px-3 py-2 text-center text-xs text-brand-gray-500 shadow-sm border border-brand-gray-100 backdrop-blur-md">
                Map interface ready. Google Maps SDK marker mapping configuration holds active coordinate slots.
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns - Booking card & Landlord Specs */}
        <div className="space-y-6">
               {/* Booking Inquiry Card */}
          {(!user || user.role === 'tenant') && (
            <div className="rounded-2xl bg-white p-6 shadow-premium border border-brand-gray-100 space-y-4">
              <h3 className="text-lg font-bold text-brand-gray-900">Send Rental Request</h3>
              <p className="text-xs text-brand-gray-400 leading-relaxed">
                Submit a rental request to this property owner. They will review your application and get in touch with you.
              </p>

              {bookingSuccess && (
                <div className="rounded-xl bg-green-50 p-4 text-xs text-brand-success border border-emerald-200">
                  {bookingSuccess}
                </div>
              )}

              {bookingError && (
                <div className="rounded-xl bg-red-50 p-4 text-xs text-red-650 border border-red-200">
                  {bookingError}
                </div>
              )}

              <button
                onClick={handleBookingClick}
                disabled={!house.availability || house.status === 'Reserved' || house.status === 'Rented'}
                className="btn-primary w-full py-3.5 text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                {house.status === 'Reserved' || house.status === 'Rented' || !house.availability
                  ? 'Unavailable (Rented/Reserved)' 
                  : 'Send Rental Request'}
              </button>
            </div>
          )}

          {/* Owner details card */}
          <div className="rounded-2xl bg-white p-6 shadow-premium border border-brand-gray-100">
            <h3 className="text-lg font-bold text-brand-gray-900">Host Contact Info</h3>
            {!user ? (
              <div className="mt-4 text-center space-y-3">
                <p className="text-sm text-brand-gray-500">
                  Please log in to contact the host.
                </p>
                <Link to="/login" className="btn-secondary w-full inline-block text-xs py-2.5">
                  Sign In to Contact Host
                </Link>
              </div>
            ) : (user._id === house.owner._id || user._id === house.owner || isRequestAccepted) ? (
              <div className="mt-4 space-y-4 text-brand-gray-700">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-brand-success flex items-center justify-center text-white font-bold capitalize">
                    {(house.owner.name || 'H').charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold capitalize text-brand-gray-800">{house.owner.name}</div>
                    <div className="text-xs text-emerald-600 font-semibold uppercase">Rental Request Accepted</div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-brand-gray-100 pt-4 text-sm text-brand-gray-650">
                  <div className="flex items-center gap-2">
                    <HiPhone className="h-4 w-4 text-brand-gray-400 flex-shrink-0" />
                    <span>{house.ownerPhone || house.owner.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <HiMail className="h-4 w-4 text-brand-gray-400 flex-shrink-0" />
                    <span className="truncate">{house.ownerEmail || house.owner.email}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-center space-y-3 p-2 bg-brand-gray-50 rounded-xl border border-brand-gray-200">
                <p className="text-xs text-brand-gray-500 leading-relaxed">
                  Owner contact details will be unlocked once your Rental Request is <strong>Accepted</strong>.
                </p>
                {hasSubmittedRequest ? (
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 capitalize">
                    Request Status: {requestStatus}
                  </span>
                ) : (
                  <p className="text-[10px] text-brand-gray-400">
                    Submit a rental request on the left card to initiate connection.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar Properties dynamic feed */}
      {similarProps.length > 0 && (
        <section className="mt-16 border-t border-brand-gray-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-brand-gray-900 mb-6">
            Similar Properties in {house.city}
          </h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarProps.map((p) => {
              const similarImage =
                p.images && p.images.length > 0
                  ? p.images[0].startsWith('http')
                    ? p.images[0]
                    : `http://localhost:5000${p.images[0]}`
                  : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=600&auto=format&fit=crop';

              return (
                <Link
                  key={p._id}
                  to={`/properties/${p._id}`}
                  className="group rounded-2xl bg-white shadow-premium hover:shadow-premium-hover border border-brand-gray-100 overflow-hidden flex flex-col transition-all duration-300"
                >
                  <div className="h-44 w-full overflow-hidden bg-brand-gray-100 relative">
                    <img
                      src={similarImage}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-4 bottom-4 rounded-lg bg-brand-dark/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      ₹{p.rent.toLocaleString('en-IN')} / mo
                    </div>
                  </div>
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-brand-accent uppercase tracking-wider">{p.propertyType}</span>
                      <h4 className="font-bold text-brand-gray-900 text-sm line-clamp-1 group-hover:text-brand-accent transition-colors mt-0.5">{p.title}</h4>
                      <p className="text-xs text-brand-gray-400 flex items-center gap-0.5 mt-0.5">
                        <HiLocationMarker className="h-3.5 w-3.5 flex-shrink-0" />
                        {p.location}, {p.city}
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-brand-gray-100 text-xs text-brand-gray-500 mt-4">
                      <span>{p.bedrooms} Beds</span>
                      <span>{p.bathrooms} Baths</span>
                      <span className="font-bold text-brand-accent uppercase tracking-wider flex items-center gap-0.5">
                        View <IoChevronForward className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Booking confirmation modal popup */}
      <ConfirmDialog
        isOpen={bookingModalOpen}
        title="Send Rental Request"
        message="Do you want to send a rental request to this property owner?"
        confirmLabel={bookingLoading ? 'Sending...' : 'Send Request'}
        onConfirm={handleConfirmBooking}
        onCancel={() => setBookingModalOpen(false)}
      />
    </div>
  );
};

export default HouseDetails;
