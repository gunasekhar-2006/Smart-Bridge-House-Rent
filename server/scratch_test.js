// Backend syntax loader test script
try {
  console.log('Testing schema definitions import...');
  const User = require('./models/User');
  const House = require('./models/House');
  const Booking = require('./models/Booking');
  const Favorite = require('./models/Favorite');
  const Review = require('./models/Review');
  console.log('✔ Schemas imported successfully.');

  console.log('Testing middlewares and utilities import...');
  const generateToken = require('./utils/generateToken');
  const { protect, authorize } = require('./middleware/authGuard');
  const upload = require('./middleware/upload');
  const { validateRegister } = require('./middleware/validators');
  const errorHandler = require('./middleware/errorHandler');
  console.log('✔ Middlewares imported successfully.');

  console.log('Testing routes loading...');
  const authRoutes = require('./routes/authRoutes');
  const propertyRoutes = require('./routes/propertyRoutes');
  const bookingRoutes = require('./routes/bookingRoutes');
  const favoriteRoutes = require('./routes/favoriteRoutes');
  const reviewRoutes = require('./routes/reviewRoutes');
  console.log('✔ Routing layers loaded successfully.');

  console.log('✔ All backend components loaded successfully! No syntax or resolution issues found.');
  process.exit(0);
} catch (error) {
  console.error('❌ Loading components failed:');
  console.error(error);
  process.exit(1);
}
