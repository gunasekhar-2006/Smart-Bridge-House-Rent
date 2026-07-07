import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiMenu, HiX, HiHome, HiHeart, HiClipboardList, HiUser, HiLogout, HiPlusCircle } from 'react-icons/hi';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Home', path: '/', show: true },
    { name: 'Browse Houses', path: '/', show: true },
    {
      name: 'Dashboard',
      path: user?.role === 'tenant' ? '/tenant-dashboard' : '/owner-dashboard',
      show: !!user,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-brand-light">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-brand-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold tracking-tight text-brand-accent">
                HouseHunt
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map(
                (link) =>
                  link.show && (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => {
                        if (link.name === 'Browse Houses') {
                          setTimeout(() => {
                            const el = document.getElementById('listings-feed');
                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 100);
                        }
                      }}
                      className={`text-sm font-semibold transition-colors hover:text-brand-accent ${
                        isActive(link.path) && link.name !== 'Browse Houses'
                          ? 'text-brand-accent'
                          : 'text-brand-gray-600'
                      }`}
                    >
                      {link.name}
                    </Link>
                  )
              )}
            </nav>

            {/* Desktop Auth Controls */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded-full bg-brand-gray-100 py-1.5 px-3">
                    <span className="text-xs font-semibold text-brand-gray-750 capitalize">
                      {user.name} ({user.role})
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-brand-gray-600 hover:text-brand-accent transition-colors"
                  >
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary py-2 px-5 text-sm font-semibold">
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggler */}
            <div className="flex md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center rounded-lg p-2 text-brand-gray-600 hover:bg-brand-gray-100 focus:outline-none"
              >
                {isOpen ? <HiX className="h-6 w-6" /> : <HiMenu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {isOpen && (
          <div className="md:hidden border-t border-brand-gray-200 bg-white px-4 py-3 space-y-1 shadow-md">
            {navLinks.map(
              (link) =>
                link.show && (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => {
                      setIsOpen(false);
                      if (link.name === 'Browse Houses') {
                        setTimeout(() => {
                          const el = document.getElementById('listings-feed');
                          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 100);
                      }
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-semibold transition-colors ${
                      isActive(link.path) && link.name !== 'Browse Houses'
                        ? 'bg-blue-50 text-brand-accent'
                        : 'text-brand-gray-700 hover:bg-brand-gray-50'
                    }`}
                  >
                    {link.name}
                  </Link>
                )
            )}
            <hr className="my-2 border-brand-gray-200" />
            {user ? (
              <div className="pt-2">
                <div className="flex items-center gap-3 px-3 py-2">
                  <div>
                    <div className="text-sm font-semibold text-brand-gray-800 capitalize">
                      {user.name} ({user.role})
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-base font-semibold text-red-500 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-brand-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-brand-gray-700 hover:bg-brand-gray-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="btn-primary flex items-center justify-center px-4 py-2.5 text-center text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <span className="text-xl font-bold text-brand-accent">
                HouseHunt
              </span>
              <p className="mt-2 text-sm text-brand-gray-500">
                Find rental houses, compare properties and connect directly with owners.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-gray-400">
                Quick Links
              </h3>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link to="/" className="text-sm text-brand-gray-500 hover:text-brand-accent">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/" className="text-sm text-brand-gray-500 hover:text-brand-accent">
                    Browse Houses
                  </Link>
                </li>
                {user && (
                  <li>
                    <Link
                      to={user.role === 'owner' ? '/owner-dashboard' : '/tenant-dashboard'}
                      className="text-sm text-brand-gray-500 hover:text-brand-accent"
                    >
                      Dashboard
                    </Link>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-gray-400">
                Contact
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-brand-gray-500">
                <li>support@househunt.in</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 border-t border-brand-gray-200 pt-6 text-center">
            <p className="text-xs text-brand-gray-400">
              &copy; 2026 HouseHunt. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
