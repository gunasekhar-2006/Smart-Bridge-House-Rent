import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SkeletonCard from '../components/SkeletonCard';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  HiSearch,
  HiFilter,
  HiLocationMarker,
  HiHeart,
  HiShieldCheck,
  HiTrendingUp,
  HiStar,
  HiOutlineUserGroup,
  HiCheck,
} from 'react-icons/hi';
import { IoBedOutline, IoSparklesOutline } from 'react-icons/io5';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const listingsRef = useRef(null);

  const [properties, setProperties] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filter States
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [furnished, setFurnished] = useState('');
  const [parking, setParking] = useState(false);
  const [availability, setAvailability] = useState(true);
  
  // Location proximity search states
  const [nearMe, setNearMe] = useState(false);
  const [userLat, setUserLat] = useState(37.7749);
  const [userLng, setUserLng] = useState(-122.4194);

  const [showFilters, setShowFilters] = useState(false);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedHouseId, setSelectedHouseId] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [bookingDate, setBookingDate] = useState('');

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      const params = {};
      if (search) params.search = search;
      if (city) params.city = city;
      if (minRent) params.minRent = minRent;
      if (maxRent) params.maxRent = maxRent;
      if (bedrooms) params.bedrooms = bedrooms;
      if (bathrooms) params.bathrooms = bathrooms;
      if (propertyType) params.propertyType = propertyType;
      if (furnished) params.furnished = furnished;
      if (parking) params.parking = 'true';
      if (availability) params.availability = 'true';
      
      if (nearMe) {
        params.lat = userLat;
        params.lng = userLng;
        params.radius = 15000;
      }

      const res = await api.get('/properties', { params });
      if (res.success) {
        setProperties(res.data);
      }
    } catch (err) {
      setErrorMsg('Failed to fetch property listings. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    if (user && user.role === 'tenant') {
      try {
        const res = await api.get('/favorites');
        if (res.success) {
          setFavorites(res.data.map((fav) => fav.house._id));
        }
      } catch (err) {
        console.error('Error fetching favorites:', err);
      }
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchFavorites();
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProperties();
    scrollToListings();
  };

  const handleCityClick = (cityName) => {
    setCity(cityName);
    // Delayed query call to sync state
    setTimeout(() => {
      fetchProperties();
      scrollToListings();
    }, 50);
  };

  const scrollToListings = () => {
    listingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleClearFilters = () => {
    setSearch('');
    setCity('');
    setMinRent('');
    setMaxRent('');
    setBedrooms('');
    setBathrooms('');
    setPropertyType('');
    setFurnished('');
    setParking(false);
    setNearMe(false);
    setAvailability(true);
    setTimeout(() => {
      fetchProperties();
    }, 50);
  };

  const handleFavoriteToggle = async (e, propertyId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'tenant') {
      alert('Only tenants can save favorites.');
      return;
    }

    try {
      const isFav = favorites.includes(propertyId);
      if (isFav) {
        const res = await api.delete(`/favorites/${propertyId}`);
        if (res.success) {
          setFavorites(favorites.filter((id) => id !== propertyId));
        }
      } else {
        const res = await api.post('/favorites', { house: propertyId });
        if (res.success) {
          setFavorites([...favorites, propertyId]);
        }
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const triggerQuickBooking = (e, houseId) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'tenant') {
      alert('Only tenants can send rental requests.');
      return;
    }

    setSelectedHouseId(houseId);
    setDialogOpen(true);
  };

  const handleConfirmQuickBooking = async () => {
    try {
      setConfirmLoading(true);
      const res = await api.post('/bookings', {
        house: selectedHouseId,
        bookingDate: new Date(Date.now() + 86400000).toISOString(),
      });

      if (res.success) {
        alert('Rental request sent successfully. The owner will review your request.');
        setDialogOpen(false);
        fetchProperties(); // Sync availability
      }
    } catch (err) {
      alert(err.message || 'Failed to submit rental request.');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <div className="pb-24 bg-brand-light">
      
      {/* 1. Hero Landing Section */}
      <section className="bg-brand-accent py-20 text-white text-center">
        <div className="mx-auto max-w-4xl px-4 space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Find Rental Houses Easily
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-blue-100">
            Search rental houses, compare properties and connect directly with owners.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <button 
              onClick={scrollToListings} 
              className="bg-white text-brand-accent hover:bg-brand-gray-100 font-semibold px-6 py-3 rounded-lg shadow-sm"
            >
              Browse Houses
            </button>
            <Link
              to={user && user.role === 'owner' ? '/add-property' : '/login'}
              className="bg-transparent hover:bg-white/10 text-white border border-white font-semibold px-6 py-3 rounded-lg"
            >
              List Property
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Simple Search Section */}
      <section className="mx-auto max-w-4xl px-4 -mt-8 relative z-10">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-xl p-6 shadow-md border border-brand-gray-200 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-brand-gray-600 uppercase mb-1">City</label>
            <input
              type="text"
              placeholder="e.g. Hyderabad"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-brand-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-gray-600 uppercase mb-1">Area</label>
            <input
              type="text"
              placeholder="e.g. Sector 2"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-brand-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-gray-600 uppercase mb-1">Max Budget (₹)</label>
            <input
              type="number"
              placeholder="e.g. 20000"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              className="w-full rounded-lg border border-brand-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-brand-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-gray-600 uppercase mb-1">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-lg border border-brand-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-brand-accent"
            >
              <option value="">Any Type</option>
              <option value="apartment">Apartment</option>
              <option value="house">Independent House</option>
              <option value="studio">PG / Hostel</option>
              <option value="villa">Villa</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleClearFilters}
              className="w-1/3 bg-brand-gray-100 hover:bg-brand-gray-200 text-brand-gray-700 py-2 rounded-lg text-sm font-semibold"
            >
              Clear
            </button>
            <button
              type="submit"
              className="w-2/3 bg-brand-accent hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold"
            >
              Search
            </button>
          </div>
        </form>
      </section>

      {/* 3. Popular Indian Cities Shortcut Section */}
      <section className="mx-auto max-w-7xl px-4 mt-12 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold text-brand-gray-900 mb-4 text-center">Popular Indian Cities</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {[
            'Hyderabad',
            'Bengaluru',
            'Chennai',
            'Mumbai',
            'Delhi',
            'Pune',
            'Visakhapatnam',
            'Vijayawada',
            'Rajahmundry'
          ].map((cityName) => (
            <button
              key={cityName}
              type="button"
              onClick={() => handleCityClick(cityName)}
              className={`px-4 py-2 rounded-full border text-sm font-semibold transition-colors ${
                city.toLowerCase() === cityName.toLowerCase()
                  ? 'bg-brand-accent text-white border-brand-accent'
                  : 'bg-white text-brand-gray-700 hover:bg-brand-gray-100 border-brand-gray-300'
              }`}
            >
              {cityName}
            </button>
          ))}
        </div>
      </section>

      {/* 4. Featured Properties Section */}
      <section id="listings-feed" ref={listingsRef} className="mx-auto max-w-7xl px-4 mt-16 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-brand-gray-200 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-brand-gray-900">Featured Properties</h2>
            <p className="text-sm text-brand-gray-500">Explore clean and affordable rental listings direct from owners.</p>
          </div>
          {city && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-accent border border-blue-200 flex items-center gap-1">
              City: {city} <button onClick={() => handleCityClick('')} className="font-bold hover:text-red-500 ml-1">&times;</button>
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200 mb-6">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="rounded-lg border border-brand-gray-250 bg-white p-12 text-center shadow-sm">
            <h3 className="text-lg font-bold text-brand-gray-900">No properties found</h3>
            <p className="mt-1 text-sm text-brand-gray-500">
              There are no available listings matching your specific criteria.
            </p>
            <button
              onClick={handleClearFilters}
              className="bg-brand-accent hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg mt-4 text-sm"
            >
              Reset Search
            </button>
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

              // Map display property type names
              const displayTypes = {
                apartment: 'Apartment',
                house: 'Independent House',
                studio: 'PG / Hostel',
                villa: 'Villa'
              };
              const typeLabel = displayTypes[house.propertyType] || house.propertyType;

              return (
                <div
                  key={house._id}
                  className="bg-white rounded-xl shadow-sm border border-brand-gray-200 flex flex-col overflow-hidden"
                >
                  {/* Photo Container */}
                  <div className="relative h-48 w-full bg-brand-gray-150">
                    <img
                      src={mainImage}
                      alt={house.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />

                    {/* Availability Badge */}
                    {house.availability && (
                      <span className="absolute right-3 top-3 bg-emerald-600 text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded">
                        Available Now
                      </span>
                    )}

                    {/* Rent Badge */}
                    <div className="absolute left-3 bottom-3 rounded bg-brand-dark/80 px-2.5 py-1 text-sm font-semibold text-white">
                      ₹{house.rent.toLocaleString('en-IN')} <span className="text-xs font-normal">/ mo</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold text-brand-accent uppercase tracking-wider block">
                        {typeLabel} • {house.furnished.replace('-', ' ')}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-brand-gray-900 leading-snug line-clamp-1 hover:text-brand-accent">
                        <Link to={`/properties/${house._id}`}>{house.title}</Link>
                      </h3>
                      <p className="mt-1 text-xs text-brand-gray-500 flex items-center gap-1">
                        <HiLocationMarker className="h-3.5 w-3.5 text-brand-gray-400 flex-shrink-0" />
                        {house.location}, {house.city}
                      </p>
                    </div>

                    {/* Specifications and CTA */}
                    <div className="mt-4 pt-3 border-t border-brand-gray-200 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-brand-gray-500 font-medium">
                        <span>{house.bedrooms} BHK</span>
                        <span>{house.bathrooms} Bath</span>
                      </div>

                      <div className="flex gap-2">
                        {house.availability && (!user || user.role === 'tenant') && (
                          <button
                            onClick={(e) => triggerQuickBooking(e, house._id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-xs"
                          >
                            Book Now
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
      </section>

      {/* Booking Confirm dialog */}
      <ConfirmDialog
        isOpen={dialogOpen}
        title="Send Rental Request"
        message="Do you want to send a rental request to this property owner?"
        confirmLabel={confirmLoading ? 'Sending...' : 'Send Request'}
        onConfirm={handleConfirmQuickBooking}
        onCancel={() => setDialogOpen(false)}
      />
    </div>
  );
};

export default Home;
