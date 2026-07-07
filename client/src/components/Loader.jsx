import React from 'react';

const Loader = ({ fullScreen = false }) => {
  const containerClass = fullScreen
    ? "fixed inset-0 z-50 flex items-center justify-center bg-brand-light/80 backdrop-blur-sm"
    : "flex items-center justify-center py-12";

  return (
    <div className={containerClass}>
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-12 w-12">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-4 border-brand-accent/20"></div>
          {/* Spinning inner segment */}
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-brand-accent border-t-transparent"></div>
        </div>
        {fullScreen && (
          <span className="text-sm font-semibold tracking-wide text-brand-gray-600 animate-pulse-subtle">
            Loading HouseHunt...
          </span>
        )}
      </div>
    </div>
  );
};

export default Loader;
