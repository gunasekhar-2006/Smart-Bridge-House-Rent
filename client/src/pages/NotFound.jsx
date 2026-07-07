import React from 'react';
import { Link } from 'react-router-dom';
import { HiHome } from 'react-icons/hi';

const NotFound = () => {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-4 text-center animate-fade-in">
      <div className="rounded-2xl bg-white p-8 max-w-md shadow-premium border border-brand-gray-150 space-y-4">
        <div className="text-6xl font-black text-brand-accent animate-pulse-subtle">404</div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-gray-900">Page Not Found</h1>
        <p className="text-sm text-brand-gray-500 leading-relaxed">
          The property listing or layout view you are searching for does not exist or has been relocated.
        </p>
        <div className="pt-4">
          <Link to="/" className="btn-primary text-sm px-6 py-2.5 flex items-center gap-1.5 justify-center">
            <HiHome className="h-5 w-5" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
