import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import HouseDetails from './pages/HouseDetails';
import Favorites from './pages/Favorites';
import Bookings from './pages/Bookings';
import TenantDashboard from './pages/TenantDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import AddProperty from './pages/AddProperty';
import EditProperty from './pages/EditProperty';
import ProtectedRoute from './components/ProtectedRoute';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="properties/:id" element={<HouseDetails />} />
        <Route path="unauthorized" element={<Unauthorized />} />

        {/* Tenant Protected Routes */}
        <Route
          path="tenant-dashboard"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <TenantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="favorites"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <Favorites />
            </ProtectedRoute>
          }
        />
        <Route
          path="bookings"
          element={
            <ProtectedRoute allowedRoles={['tenant']}>
              <Bookings />
            </ProtectedRoute>
          }
        />

        {/* Owner Protected Routes */}
        <Route
          path="owner-dashboard"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="add-property"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <AddProperty />
            </ProtectedRoute>
          }
        />
        <Route
          path="edit-property/:id"
          element={
            <ProtectedRoute allowedRoles={['owner', 'admin']}>
              <EditProperty />
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
