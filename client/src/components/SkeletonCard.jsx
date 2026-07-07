import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="animate-pulse rounded-2xl bg-white shadow-premium border border-brand-gray-100 flex flex-col overflow-hidden">
      {/* Shimmering Cover Image */}
      <div className="h-56 w-full bg-brand-gray-200 relative"></div>

      {/* Shimmering Details body */}
      <div className="p-5 flex-grow space-y-4">
        <div>
          {/* Property category tag placeholder */}
          <div className="h-3 w-1/4 rounded bg-brand-gray-200"></div>
          {/* Title placeholder */}
          <div className="h-5 w-3/4 rounded bg-brand-gray-200 mt-2"></div>
          {/* Location placeholder */}
          <div className="h-4 w-1/2 rounded bg-brand-gray-200 mt-2"></div>
        </div>

        {/* Shimmering separator and bottom metrics row */}
        <div className="pt-4 border-t border-brand-gray-100 flex justify-between">
          <div className="h-4 w-12 rounded bg-brand-gray-200"></div>
          <div className="h-4 w-12 rounded bg-brand-gray-200"></div>
          <div className="h-4 w-16 rounded bg-brand-gray-200"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
