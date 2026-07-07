import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiUser, HiMail, HiPhone, HiLockClosed, HiEye, HiEyeOff } from 'react-icons/hi';

const Register = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: 'tenant',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setErrorMsg('');
    setLoading(true);
    const res = await signup({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: data.role,
    });
    setLoading(false);

    if (res.success) {
      if (data.role === 'owner') {
        navigate('/owner-dashboard');
      } else {
        navigate('/');
      }
    } else {
      setErrorMsg(res.message || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-brand-light px-4 py-12">
      <div className="w-full max-w-md bg-white border border-brand-gray-200 rounded-xl p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-gray-900 text-center">
            Register
          </h2>
          <p className="mt-2 text-sm text-brand-gray-500 text-center">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-accent hover:underline transition-all"
            >
              Login here
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200">
            {errorMsg}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {/* Custom Role Selector Toggle Cards */}
          <div>
            <label className="block text-sm font-semibold text-brand-gray-700 mb-2">
              Select Your Role
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                  selectedRole === 'tenant'
                    ? 'border-brand-accent bg-blue-50/50 text-brand-accent shadow-sm'
                    : 'border-brand-gray-200 hover:bg-brand-gray-50 text-brand-gray-500'
                }`}
              >
                <input
                  type="radio"
                  value="tenant"
                  {...register('role')}
                  className="sr-only"
                />
                <span className="text-sm font-bold">Tenant</span>
                <span className="mt-0.5 text-xs text-brand-gray-400">Search rentals</span>
              </label>

              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-3 text-center transition-all ${
                  selectedRole === 'owner'
                    ? 'border-brand-accent bg-blue-50/50 text-brand-accent shadow-sm'
                    : 'border-brand-gray-200 hover:bg-brand-gray-50 text-brand-gray-500'
                }`}
              >
                <input
                  type="radio"
                  value="owner"
                  {...register('role')}
                  className="sr-only"
                />
                <span className="text-sm font-bold">Owner</span>
                <span className="mt-0.5 text-xs text-brand-gray-400">Publish houses</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-brand-gray-700">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                {...register('name', { required: 'Name is required' })}
                className="mt-1 block w-full rounded-lg border border-brand-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-brand-gray-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
                className="mt-1 block w-full rounded-lg border border-brand-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                placeholder="name@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-brand-gray-700">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                {...register('phone', { required: 'Phone number is required' })}
                className="mt-1 block w-full rounded-lg border border-brand-gray-300 py-2.5 px-3.5 text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                placeholder="+91 98765 43210"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-brand-gray-700">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  })}
                  className="block w-full rounded-lg border border-brand-gray-300 py-2.5 pl-3.5 pr-10 text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-brand-gray-400 hover:text-brand-gray-600 focus:outline-none"
                >
                  {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5 text-sm font-semibold mt-2"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
