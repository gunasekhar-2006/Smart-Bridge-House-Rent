import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { HiLocationMarker, HiPhone, HiMail, HiCheckCircle, HiClock, HiXCircle } from 'react-icons/hi';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await api.get('/bookings');
      if (res.success) {
        setBookings(res.data);
      }
    } catch (err) {
      setErrorMsg('Failed to load bookings history log.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'accepted':
        return {
          bg: 'bg-emerald-50 text-brand-success border-emerald-200',
          dot: 'bg-brand-success',
          icon: HiCheckCircle,
          desc: 'Landlord accepted your booking request. Please get in touch using contact details.',
        };
      case 'rejected':
        return {
          bg: 'bg-red-50 text-red-600 border-red-200',
          dot: 'bg-red-500',
          icon: HiXCircle,
          desc: 'Request declined by landlord or listing is rented out.',
        };
      case 'completed':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          dot: 'bg-slate-500',
          icon: HiCheckCircle,
          desc: 'Lease completed. Thank you for booking through HouseHunt!',
        };
      default: // pending
        return {
          bg: 'bg-yellow-50 text-yellow-600 border-yellow-200',
          dot: 'bg-yellow-500',
          icon: HiClock,
          desc: 'Awaiting landlord validation review. We will notify you once update occurs.',
        };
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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-brand-gray-900 mb-2">My Bookings Timeline</h1>
        <p className="text-sm text-brand-gray-500">Track and manage historic states of your rental application workflows.</p>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {errorMsg}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-brand-gray-250 p-12 text-center bg-white shadow-sm">
          <h3 className="text-lg font-bold text-brand-gray-900">No bookings found</h3>
          <p className="mt-1 text-sm text-brand-gray-500">
            You haven't requested any property rental bookings yet.
          </p>
          <Link to="/" className="btn-primary mt-6 inline-block text-sm">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="relative border-l-2 border-brand-gray-200 ml-4 pl-6 space-y-8">
          {bookings.map((booking) => {
            const house = booking.house;
            if (!house) return null;

            const mainImage =
              house.images && house.images.length > 0
                ? house.images[0].startsWith('http')
                  ? house.images[0]
                  : `http://localhost:5000${house.images[0]}`
                : 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=600&auto=format&fit=crop';

            const status = getStatusConfig(booking.status);
            const StatusIcon = status.icon;

            return (
              <div key={booking._id} className="relative animate-fade-up">
                {/* Timeline Dot Indicator */}
                <span className={`absolute -left-[31px] top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white ring-4 ring-brand-light ${status.dot}`}></span>

                 {/* Booking Timeline Card */}
                <div className="bg-white rounded-xl p-5 border border-brand-gray-200 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                  <div className="flex flex-col sm:flex-row gap-4 items-center w-full md:w-2/3">
                    <img
                      src={mainImage}
                      alt={house.title}
                      className="h-20 w-28 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="space-y-1 text-center sm:text-left">
                      <span className="text-xs font-bold text-brand-accent uppercase tracking-wider block">
                        {house.bedrooms} BHK • {house.propertyType}
                      </span>
                      <h3 className="text-base font-bold text-brand-gray-900 hover:text-brand-accent leading-snug">
                        <Link to={`/properties/${house._id}`}>{house.title}</Link>
                      </h3>
                      <p className="text-xs text-brand-gray-500 flex items-center justify-center sm:justify-start gap-0.5">
                        <HiLocationMarker className="h-3.5 w-3.5 text-brand-gray-400" />
                        {house.location}, {house.city}
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto flex flex-col items-center md:items-end space-y-2">
                    <div className="text-center md:text-right">
                      <span className="block text-[10px] font-bold text-brand-gray-400 uppercase tracking-widest">
                        Requested Date
                      </span>
                      <span className="text-sm font-semibold text-brand-gray-800">
                        {new Date(booking.bookingDate).toLocaleDateString()}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold uppercase tracking-wider capitalize ${status.bg}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {booking.status}
                    </span>
                  </div>
                </div>

                {/* Sub status alert text */}
                <div className="mt-2 text-xs text-brand-gray-500 pl-2 leading-relaxed">
                  {status.desc}
                  {booking.status === 'accepted' && house.owner && (
                    <div className="mt-2 rounded-xl bg-blue-50/50 p-4 border border-blue-200/50 flex flex-wrap gap-4 text-xs font-semibold text-brand-gray-700 max-w-lg">
                      <div className="flex items-center gap-1.5">
                        <HiPhone className="h-4 w-4 text-brand-gray-400" />
                        <span>Phone: {house.owner.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <HiMail className="h-4 w-4 text-brand-gray-400" />
                        <span>Email: {house.owner.email}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Bookings;
