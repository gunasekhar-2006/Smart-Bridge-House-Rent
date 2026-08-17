# 🏠 HouseHunt – MERN Rental House Management Platform

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application developed as part of the **SmartBridge Internship Project**. HouseHunt connects property owners and tenants on a single platform where owners can list rental properties and tenants can search, explore, and send rental requests.

---

## 📌 Project Overview

HouseHunt is a rental house management platform designed to simplify the house rental process by connecting **property owners** and **tenants** without intermediaries.

The application provides separate dashboards for owners and tenants, role-based authentication, property management, wishlist functionality, rental requests, and advanced property search.

---

# ✨ Features

## 👤 Tenant Features

- User Registration & Login
- Browse available rental properties
- Search & filter properties
- View complete property details
- Add/Remove Wishlist
- Send rental request to owner
- View booking/request history
- View owner contact information
- Profile Management

---

## 🏡 Owner Features

- Owner Registration & Login
- Dedicated Owner Dashboard
- Add New Property
- Edit Existing Property
- Delete Property
- View All Listed Properties
- Receive Rental Requests
- Accept / Reject Requests
- Manage Property Availability
- Profile Management

---

## 🔐 Authentication

- JWT Authentication
- Role-based Access Control
- Protected Routes
- Secure Password Storage

---

## 🔎 Property Features

- Property Images
- Property Details
- Property Type
- Bedrooms & Bathrooms
- Furnishing Status
- Monthly Rent
- Property Availability
- Owner Contact Details

---

# 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React.js + Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| Backend | Node.js |
| Framework | Express.js |
| Database | MongoDB Atlas |
| Authentication | JWT |
| Image Upload | Multer |
| HTTP Client | Axios |

---

# 📂 Project Structure:

```
HouseHunt/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── AddProperty.jsx
│   │   │   ├── Bookings.jsx
│   │   │   ├── EditProperty.jsx
│   │   │   ├── Favorites.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── HouseDetails.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── OwnerDashboard.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── TenantDashboard.jsx
│   │   │   ├── Unauthorized.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── favoriteController.js
│   │   ├── propertyController.js
│   │   └── reviewController.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── errorHandler.js
│   │   ├── upload.js
│   │   └── validators.js
│   ├── models/
│   │   ├── User.js
│   │   ├── House.js
│   │   ├── Booking.js
│   │   ├── Favorite.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── favoriteRoutes.js
│   │   ├── propertyRoutes.js
│   │   └── reviewRoutes.js
│   ├── uploads/
│   ├── utils/
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── docs/
│
├── demo/
│   ├── screenshots/
│   └── videos/
│
├── .gitignore
├── dev.js
├── package.json
└── README.md

```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/gunasekhar-2006/Smart-Bridge-House-Rent.git

cd Smart-Bridge-House-Rent
```

---

## Install Dependencies

```bash
npm install
```

or manually

```bash
cd client
npm install

cd ../server
npm install
```

---

## Configure Environment Variables

### Server

Create

```
server/.env
```

Example

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

---

### Client

Create

```
client/.env
```

Example

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Seed Database (Optional)

```bash
npm run seed
```

---

## Run Project

```bash
npm run dev
```

or

Backend

```bash
cd server

npm run dev
```

Frontend

```bash
cd client

npm run dev
```

---

# 📖 Application Workflow

## Tenant

Register/Login

↓

Browse Properties

↓

View Property Details

↓

Add Wishlist

↓

Send Rental Request

↓

Owner Reviews Request

↓

Booking Status Updated

---

## Owner

Register/Login

↓

Add Property

↓

Manage Properties

↓

Receive Rental Requests

↓

Accept / Reject Requests

↓

Manage Availability

---

# 📑 API Modules

- Authentication
- Users
- Properties
- Rental Requests
- Wishlist
- Reviews

---

# 📁 Documentation

Project documentation is available inside:

```
docs/
```

Includes:

- Project Report
- Architecture Diagram
- API Documentation
- Database Schema

---

# 🎥 Demo

Project demo resources are available inside:

```
demo/
```

Includes:

- Application Screenshots
- Demo Video

---

# 👥 Team Members

| Name | Role |
|------|------|
| **Rokkam Guna Sekhar** | Backend Development, API Integration, Project Lead |
| **Korukuppala Ganesh Nooka Raju** | Frontend Development |
| **Paruchuri Venkatesh** | Database Design & MongoDB |
| **Thota Shanmukh Raghu Vamsi** | Project Architecture & Support |

---

# 🚀 Future Enhancements

- Google Maps Integration
- Email Notifications
- Chat Between Owner & Tenant
- Online Rent Payment
- Admin Dashboard
- Cloud Image Storage (Cloudinary)
- Property Location Maps
- Mobile Responsive Improvements
- Deployment on Render & Vercel

---

# 📌 Internship Information

**Project Title**

HouseHunt – MERN Rental House Management Platform

**Internship**

SmartBridge Virtual Internship

**Technology**

MERN Stack

---

# 🙏 Acknowledgements

- SmartBridge
- MongoDB Atlas
- React
- Express.js
- Node.js
- Tailwind CSS
- Vite

---

## ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub.

---

## 📧 Contact

**Project Repository**

https://github.com/gunasekhar-2006/Smart-Bridge-House-Rent

---
