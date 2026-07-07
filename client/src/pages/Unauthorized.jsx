import React from 'react';
import { Link } from 'react-router-dom';
import { HiShieldExclamation } from 'react-icons/hi';

const Unauthorized = () => {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-4 text-center animate-fade-in">
      <div className="rounded-2xl bg-white p-8 max-w-md shadow-premium border border-brand-gray-150 space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 shadow-sm">
          <HiShieldExclamation className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-gray-900">Access Denied</h1>
        <p className="text-sm text-brand-gray-500 leading-relaxed">
          You do not have the required permissions to view this dashboard page. Please authenticate with a different account or role profile.
        </p>
        <div className="pt-4 flex justify-center gap-3">
          <Link to="/" className="btn-primary text-sm px-5 py-2.5">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
