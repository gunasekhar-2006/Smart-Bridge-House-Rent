const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

// Initialize app
const app = express();

// Connect to Database
connectDB();

// Global Middlewares
app.use(cors({ origin: '*' })); // Allow cross-origin requests
app.use(express.json()); // Body parser
app.use(express.urlencoded({ extended: true }));

// HTTP Request logging in development
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Serve uploaded property images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API routers
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/reviews', reviewRoutes);

// Base route healthcheck
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HouseHunt API Server is healthy and running',
    timestamp: new Date(),
  });
});

// Wildcard API 404 handler
app.use('/api/*', (req, res, next) => {
  res.status(404);
  next(new Error(`API Route not found: ${req.originalUrl}`));
});

// Fallback error handler middleware
app.use(errorHandler);

// Define PORT
const PORT = process.env.PORT || 5000;

// Listen to requests
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
