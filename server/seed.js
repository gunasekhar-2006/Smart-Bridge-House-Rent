const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const House = require('./models/House');
const Booking = require('./models/Booking');
const Favorite = require('./models/Favorite');
const Review = require('./models/Review');

dotenv.config();

const CITIES = [
  { name: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.3850, lng: 78.4867 },
  { name: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lng: 77.5946 },
  { name: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lng: 80.2707 },
  { name: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi', state: 'Delhi', country: 'India', lat: 28.7041, lng: 77.1025 },
  { name: 'Pune', state: 'Maharashtra', country: 'India', lat: 18.5204, lng: 73.8567 },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lng: 83.2185 },
  { name: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', lat: 16.5062, lng: 80.6480 },
  { name: 'Rajahmundry', state: 'Andhra Pradesh', country: 'India', lat: 17.0005, lng: 81.8040 },
];

const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=800&auto=format&fit=crop',
];

const reviewComments = [
  'Absolutely loved my stay here! The house is clean and the owner was very cooperative.',
  'Great value for money. Close to local public transport and grocery stores.',
  'The listing descriptions are very accurate. Beautifully furnished studio.',
  'Nice and quiet neighborhood. Clean and parking is abundant.',
  'Well maintained apartment. Had a slight issue with hot water but the landlord fixed it quickly.',
  'Stunning skyline views! High quality amenities and secure building.',
];

const seedDB = async () => {
  try {
    console.log('Connecting to MongoDB Atlas for seeding...');
    if (!process.env.MONGODB_URI) {
      console.error('❌ Error: MONGODB_URI is not defined in environment variables. Seeding aborted.');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected! Cleaning up existing database collections...');

    await User.deleteMany({});
    await House.deleteMany({});
    await Booking.deleteMany({});
    await Favorite.deleteMany({});
    await Review.deleteMany({});

    console.log('Wiped database. Seeding Users (5 Owners, 15 Tenants)...');

    // 1. Create Owners
    const owners = [];
    const ownerNames = ['Ramesh Kumar', 'Suresh Rao', 'Anjali Sharma', 'Rahul Verma', 'Karan Johar'];
    for (let i = 1; i <= 5; i++) {
      const owner = await User.create({
        name: ownerNames[i - 1],
        email: `owner${i}@househunt.com`,
        phone: `+91 98765 4320${i}`,
        password: 'password123',
        role: 'owner',
        profileImage: '',
      });
      owners.push(owner);
    }

    // 2. Create Tenants
    const tenants = [];
    const tenantNames = [
      'Ram Kumar', 'Rahul', 'Ganesh', 'Priya', 'Amit Patel',
      'Neha Sharma', 'Rohan Das', 'Deepika', 'Sanjay Dutt', 'Vijay',
      'Ajay Devgn', 'Pooja Hegde', 'Sunita', 'Kiran Bedi', 'Rajesh Hamal'
    ];
    for (let i = 1; i <= 15; i++) {
      const tenant = await User.create({
        name: tenantNames[i - 1],
        email: `tenant${i}@househunt.com`,
        phone: `+91 98765 4321${i < 10 ? '0' + i : i}`,
        password: 'password123',
        role: 'tenant',
        profileImage: '',
      });
      tenants.push(tenant);
    }

    console.log('Seeded Users. Seeding 20 properties across popular Indian cities...');

    // 3. Create 20 Properties
    const properties = [];
    const titles = [
      'Standard 2 BHK Apartment near Tech Park',
      'Cozy PG Room for Students',
      'Independent House with Parking Space',
      'Spacious 3 BHK Apartment',
      '1 BHK Flat with Balcony',
      'Semi-Furnished 2 BHK House',
      'Budget PG and Hostel for Boys/Girls',
      'Clean Studio Room with Basic Amenities',
    ];

    const propertyTypes = ['apartment', 'studio', 'house', 'villa'];
    const furnishedStates = ['unfurnished', 'semi-furnished', 'fully-furnished'];

    for (let i = 0; i < 20; i++) {
      const cityData = CITIES[i % CITIES.length];
      const owner = owners[i % owners.length];
      
      // Inject random offsets to coordinates so properties don't stack directly
      const latOffset = (Math.random() - 0.5) * 0.04;
      const lngOffset = (Math.random() - 0.5) * 0.04;
      const latitude = Number((cityData.lat + latOffset).toFixed(5));
      const longitude = Number((cityData.lng + lngOffset).toFixed(5));

      const title = `${cityData.name} ${titles[i % titles.length]}`;
      // Indian Rupees rents, e.g., 8,000 to 28,000
      const rents = [8000, 12500, 15000, 18000, 20000, 22000, 25000, 28000];
      const rent = rents[i % rents.length];
      const bedrooms = (i % 3) + 1; // 1-3 beds
      const bathrooms = Math.max(1, bedrooms - (i % 2)); // 1-2 baths

      // Pick unique set of images
      const imagesList = [
        PROPERTY_IMAGES[i % PROPERTY_IMAGES.length],
        PROPERTY_IMAGES[(i + 1) % PROPERTY_IMAGES.length],
      ];

      const house = await House.create({
        title,
        description: `This comfortable ${propertyTypes[i % 4]} located in ${cityData.name} features ${bedrooms} spacious bedrooms and ${bathrooms} bathrooms. Very close to local public transport, supermarkets, and corporate IT parks. Excellent natural ventilation, clean tap water supply, 24/7 security, and power backup.`,
        rent,
        location: `Plot No. ${10 + i * 5}, Sector ${i % 4 + 1}`,
        city: cityData.name,
        state: cityData.state,
        country: cityData.country,
        latitude,
        longitude,
        propertyType: propertyTypes[i % 4],
        bedrooms,
        bathrooms,
        parking: i % 2 === 0,
        furnished: furnishedStates[i % 3],
        availability: i % 5 !== 0, // 80% available
        images: imagesList,
        owner: owner._id,
        area: `${1000 + (i % 5) * 250} sqft`,
        amenities: 'Power Backup, Water Supply, 24/7 Security, Parking',
      });
      properties.push(house);
    }

    console.log('Seeded Properties. Seeding Bookings...');

    // 4. Create sample Bookings
    const bookingStatuses = ['pending', 'accepted', 'rejected', 'completed'];
    for (let i = 0; i < 15; i++) {
      const tenant = tenants[i % tenants.length];
      const house = properties[(i * 3) % properties.length];
      
      // Skip if tenant is owner of house (impossible here, but good practice)
      const bookingDate = new Date();
      bookingDate.setDate(bookingDate.getDate() + (i + 1) * 3);

      await Booking.create({
        tenant: tenant._id,
        house: house._id,
        bookingDate,
        status: bookingStatuses[i % bookingStatuses.length],
      });
      
      // If booking is accepted, update house availability
      if (bookingStatuses[i % bookingStatuses.length] === 'accepted') {
        await House.findByIdAndUpdate(house._id, { availability: false });
      }
    }

    console.log('Seeded Bookings. Seeding Favorites & Wishlists...');

    // 5. Create sample Favorites
    for (let i = 0; i < 12; i++) {
      const tenant = tenants[i % tenants.length];
      const house = properties[(i * 4 + 1) % properties.length];

      try {
        await Favorite.create({
          tenant: tenant._id,
          house: house._id,
        });
      } catch (err) {
        // Skip duplicate combination catches
      }
    }

    console.log('Seeded Favorites & Wishlists. Seeding Reviews...');

    // 6. Create sample Reviews
    for (let i = 0; i < 15; i++) {
      const tenant = tenants[i % tenants.length];
      const house = properties[(i * 2 + 1) % properties.length];
      const rating = (i % 3) + 3; // 3 to 5 stars
      const comment = reviewComments[i % reviewComments.length];

      try {
        await Review.create({
          tenant: tenant._id,
          house: house._id,
          rating,
          comment,
        });
      } catch (err) {
        // Skip duplicate combination catches
      }
    }

    console.log('\n✔ Database successfully seeded with 5 Owners, 15 Tenants, 20 properties, and dynamic interactions!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding database failed:', error);
    process.exit(1);
  }
};

seedDB();
