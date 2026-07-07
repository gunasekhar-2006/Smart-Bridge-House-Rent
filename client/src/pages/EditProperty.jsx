import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { HiPencilAlt, HiArrowLeft, HiPhotograph } from 'react-icons/hi';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/properties/${id}`);
        if (res.success) {
          reset({
            title: res.data.title,
            description: res.data.description,
            rent: res.data.rent,
            propertyType: res.data.propertyType,
            location: res.data.location,
            city: res.data.city,
            area: res.data.area || '',
            furnished: res.data.furnished,
            bedrooms: res.data.bedrooms,
            bathrooms: res.data.bathrooms,
            parking: res.data.parking,
            status: res.data.status || 'Available',
            amenities: res.data.amenities || '',
            ownerPhone: res.data.ownerPhone || '',
            ownerEmail: res.data.ownerEmail || '',
          });
          setExistingImages(res.data.images || []);
        }
      } catch (err) {
        setErrorMsg('Failed to load property details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [id, reset]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
    
    // Create local object URLs for thumbnail previews
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setSubmitLoading(true);

    try {
      const formData = new FormData();
      
      // Append text fields
      Object.keys(data).forEach((key) => {
        formData.append(key, data[key]);
      });

      // Append new image files if selected
      selectedFiles.forEach((file) => {
        formData.append('images', file);
      });

      const res = await api.put(`/properties/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.success) {
        navigate('/owner-dashboard');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update property details.');
    } finally {
      setSubmitLoading(false);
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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-in">
      <Link
        to="/owner-dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-gray-500 hover:text-brand-accent mb-6 transition-colors"
      >
        <HiArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl bg-white p-8 shadow-premium border border-brand-gray-150">
        <h1 className="text-2xl font-bold tracking-tight text-brand-gray-900 mb-6 flex items-center gap-2">
          <HiPencilAlt className="h-7 w-7 text-brand-accent" />
          Edit Rental Property
        </h1>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200 mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            
            {/* Title */}
            <div className="sm:col-span-2">
              <label htmlFor="title" className="block text-sm font-semibold text-brand-gray-700">
                Property Listing Title *
              </label>
              <input
                id="title"
                type="text"
                required
                {...register('title', { required: 'Title is required' })}
                placeholder="e.g. Modern Cozy Studio near Town Square"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
            </div>

            {/* Property Type */}
            <div>
              <label htmlFor="propertyType" className="block text-sm font-semibold text-brand-gray-700">
                Property Type *
              </label>
              <select
                id="propertyType"
                {...register('propertyType')}
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              >
                <option value="apartment">Apartment</option>
                <option value="villa">Villa</option>
                <option value="house">Independent House</option>
                <option value="studio">PG / Hostel</option>
              </select>
            </div>

            {/* Furnishing */}
            <div>
              <label htmlFor="furnished" className="block text-sm font-semibold text-brand-gray-700">
                Furnishing status *
              </label>
              <select
                id="furnished"
                {...register('furnished')}
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              >
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="fully-furnished">Fully Furnished</option>
              </select>
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="block text-sm font-semibold text-brand-gray-700">
                City *
              </label>
              <input
                id="city"
                type="text"
                required
                {...register('city', { required: 'City is required' })}
                placeholder="e.g. Hyderabad"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city.message}</p>}
            </div>

            {/* Area */}
            <div>
              <label htmlFor="area" className="block text-sm font-semibold text-brand-gray-700">
                Area / Locality *
              </label>
              <input
                id="area"
                type="text"
                required
                {...register('area', { required: 'Area is required' })}
                placeholder="e.g. Gachibowli"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.area && <p className="mt-1 text-xs text-red-500">{errors.area.message}</p>}
            </div>

            {/* Full Address */}
            <div className="sm:col-span-2">
              <label htmlFor="location" className="block text-sm font-semibold text-brand-gray-700">
                Full Address *
              </label>
              <input
                id="location"
                type="text"
                required
                {...register('location', { required: 'Full Address is required' })}
                placeholder="e.g. Flat 302, Green Meadows Apartment, Gachibowli, Hyderabad"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.location && <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>}
            </div>

            {/* Rent */}
            <div>
              <label htmlFor="rent" className="block text-sm font-semibold text-brand-gray-700">
                Monthly Rent (₹) *
              </label>
              <input
                id="rent"
                type="number"
                required
                {...register('rent', { 
                  required: 'Rent is required', 
                  min: { value: 0, message: 'Rent must be positive' },
                  valueAsNumber: true 
                })}
                placeholder="e.g. 15000"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.rent && <p className="mt-1 text-xs text-red-500">{errors.rent.message}</p>}
            </div>

            {/* Bedrooms count */}
            <div>
              <label htmlFor="bedrooms" className="block text-sm font-semibold text-brand-gray-700">
                Bedrooms count *
              </label>
              <input
                id="bedrooms"
                type="number"
                required
                {...register('bedrooms', { required: 'Bedrooms count is required', min: 0, valueAsNumber: true })}
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
            </div>

            {/* Bathrooms count */}
            <div>
              <label htmlFor="bathrooms" className="block text-sm font-semibold text-brand-gray-700">
                Bathrooms count *
              </label>
              <input
                id="bathrooms"
                type="number"
                required
                {...register('bathrooms', { required: 'Bathrooms count is required', min: 0, valueAsNumber: true })}
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
            </div>

            {/* Status / Availability */}
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-brand-gray-700">
                Property Status *
              </label>
              <select
                id="status"
                {...register('status')}
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Rented">Rented</option>
              </select>
            </div>

            {/* Amenities */}
            <div className="sm:col-span-2">
              <label htmlFor="amenities" className="block text-sm font-semibold text-brand-gray-700">
                Amenities
              </label>
              <input
                id="amenities"
                type="text"
                {...register('amenities')}
                placeholder="e.g. WiFi, Power Backup, Gym, Lift, Swimming Pool"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-sm font-semibold text-brand-gray-700">
                Description *
              </label>
              <textarea
                id="description"
                required
                rows="4"
                {...register('description', { required: 'Description is required' })}
                placeholder="Detail landmarks close by, utility fee arrangements, house rules..."
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none resize-none"
              ></textarea>
              {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
            </div>

            {/* Owner contact phone */}
            <div>
              <label htmlFor="ownerPhone" className="block text-sm font-semibold text-brand-gray-700">
                Owner Phone Number *
              </label>
              <input
                id="ownerPhone"
                type="tel"
                required
                {...register('ownerPhone', { required: 'Owner phone is required' })}
                placeholder="e.g. 9876543210"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.ownerPhone && <p className="mt-1 text-xs text-red-500">{errors.ownerPhone.message}</p>}
            </div>

            {/* Owner contact email */}
            <div>
              <label htmlFor="ownerEmail" className="block text-sm font-semibold text-brand-gray-700">
                Owner Email *
              </label>
              <input
                id="ownerEmail"
                type="email"
                required
                {...register('ownerEmail', { required: 'Owner email is required' })}
                placeholder="e.g. owner@gmail.com"
                className="mt-1.5 block w-full rounded-xl border border-brand-gray-300 p-3 text-sm focus:outline-none"
              />
              {errors.ownerEmail && <p className="mt-1 text-xs text-red-500">{errors.ownerEmail.message}</p>}
            </div>

            {/* Upload single image with Live Preview */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-brand-gray-700 mb-1">
                Upload new image (replaces existing if uploaded)
              </label>
              
              <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-gray-300 hover:bg-brand-gray-50/50 transition-all">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <HiPhotograph className="h-8 w-8 text-brand-gray-400 mb-1.5" />
                <span className="text-xs font-semibold text-brand-gray-600">Click to upload new photo</span>
                <span className="text-[10px] text-brand-gray-400 mt-0.5">JPEG, PNG, WEBP up to 5MB</span>
              </label>

              {imagePreviews.length > 0 && (
                <div className="mt-4">
                  <span className="text-xs font-bold text-brand-gray-400 block mb-2">New image preview:</span>
                  <div className="flex gap-3 flex-wrap">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="h-20 w-24 rounded-lg overflow-hidden border border-brand-gray-200 shadow-sm relative">
                        <img src={preview} alt={`preview-${index}`} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {existingImages.length > 0 && imagePreviews.length === 0 && (
                <div className="mt-4">
                  <span className="text-xs font-bold text-brand-gray-400 block mb-2">Current listing photo:</span>
                  <div className="flex gap-3 flex-wrap">
                    {existingImages.map((img, index) => {
                      const imgUrl = img.startsWith('http') ? img : `http://localhost:5000${img}`;
                      return (
                        <div key={index} className="h-20 w-24 rounded-lg overflow-hidden border border-brand-gray-200 shadow-sm">
                          <img src={imgUrl} alt={`existing-${index}`} className="h-full w-full object-cover" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Toggles */}
            <div className="sm:col-span-2 flex gap-8">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('parking')}
                  className="rounded border-brand-gray-300 text-brand-accent focus:ring-brand-accent h-4 w-4"
                />
                <span className="text-sm font-semibold text-brand-gray-750">Has Parking</span>
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-brand-gray-100 flex justify-end gap-3">
            <Link to="/owner-dashboard" className="btn-secondary text-sm">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitLoading}
              className="btn-primary py-3 px-6 text-sm font-semibold"
            >
              {submitLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProperty;
