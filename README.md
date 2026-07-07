# HouseHunt - Premium Rental House Management Platform

HouseHunt is a full-stack MERN production-quality rental marketplace application inspired by modern solutions like Airbnb and MagicBricks. It serves as a seamless bridge between property owners (Owners) and tenants (Tenants) to list, search, filter, bookmark, and book residential units with zero broker overhead.

---

## 🚀 Premium Features

### 👥 Multi-Role User Hubs
*   **Tenant Hub Dashboard**: Visual metrics showing saved bookmark lists, bookings timeline, recommended houses, and nearby properties matching user geo-location.
*   **Landlord Control Dashboard**: Rich analytics tracking active listing counts, pending/accepted requests, and simulated aggregate page view metrics.
*   **Role-Based Auth Guards**: Direct route blocks checking session variables in both React and Express layers.

### 🏠 Property Ads Management
*   **Interactive Forms**: Drag-and-drop file inputs on property register with live thumbnail previews rendering prior to submission.
*   **Coordinates Index Mapping**: Geospatial coordinate points support enabling 10-15km radius circular proximity searching.
*   **Advanced Filtering**: Multi-criteria search by budget range sliders, furnishing, property type (Villa, Studio, House, Apartment), and bedroom specifications.

### 📅 Booking visits Workflow
*   **Timeline History logs**: Vertically structured timeline cards tracking inquiries through statuses (Pending, Accepted, Rejected, Completed).
*   **Agreement Availability Toggle**: Property availability state automatically turns false once booking visits transition to "accepted".

### 💬 Social Integrations
*   **Clipboard Listing Sharing**: Dynamic click copy links with interactive absolute tooltips.
*   **Verified tenant reviews**: Star ratings and comment logs on properties (owners blocked from rating their own ads).

---

## 🛠️ Technology Stack

| Component | Technology | Version | Description |
| :--- | :--- | :--- | :--- |
| **Frontend** | React, Vite | 19.x | High-performance Single Page Application base |
| **Routing** | React Router DOM | 6.x | Client router navigation wrapper |
| **Styling** | Tailwind CSS | 3.x | Design system tokens framework |
| **Forms** | React Hook Form | 7.x | Validated forms management |
| **HTTP client** | Axios | 1.x | Configured API request interceptors |
| **Backend** | Node.js / Express | 20.x / 4.x | Event-driven web application server |
| **Database** | MongoDB Atlas | Cloud | Document-based data warehouse |
| **Files** | Multer | 1.4.x | File streams processor |

---

## 📂 Folder Structure

```
House Hunt/
├── server/
│   ├── config/             # Connection configurations (db.js)
│   ├── controllers/        # Express handlers (auth, property, booking, favorite, review)
│   ├── middleware/         # Auth verification, Multer uploaders, inputs validator, errors
│   ├── models/             # Mongoose Schemas (User, House, Booking, Favorite, Review)
│   ├── routes/             # Router mappings
│   ├── utils/              # JWT sign tools
│   ├── uploads/            # Local directory serving uploaded static image assets
│   ├── .env.example
│   ├── seed.js             # Seeding database command script
│   └── server.js           # Server runner main config
│
└── client/
    ├── src/
    │   ├── components/     # Skeletons, ConfirmDialog modal, Loader overlay
    │   ├── context/        # Global Auth Context state
    │   ├── layouts/        # Layout view wrappers (MainLayout)
    │   ├── pages/          # Dashboards, Home browse feed, Auth cards, details profile
    │   ├── services/       # Base Axios instance mapping (api.js)
    │   ├── index.css       # Tailwind directives
    │   ├── App.jsx         # App router configurations
    │   └── main.jsx        # App bootstrap wrap
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Environment Variables

### Backend Configuration (`server/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/househunt?retryWrites=true&w=majority
JWT_SECRET=your_super_secure_jwt_secret_key_string
```

### Frontend Configuration (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🔗 REST API Endpoint Reference

### 🔐 Authentication (`/api/auth`)
*   `POST /register` - Public - Register new user (Validate inputs)
*   `POST /login` - Public - Authenticate user credentials, returns session JWT
*   `GET /profile` - Private - Fetch profile info of logged-in user

### 🏠 Properties (`/api/properties`)
*   `GET /` - Public - Fetch and filter properties
*   `GET /:id` - Public - Fetch specific property details and owner specs
*   `POST /` - Private (Owner only) - Register property listing (accepts up to 5 multi-part image files)
*   `PUT /:id` - Private (Owner only) - Update property details and append new files
*   `DELETE /:id` - Private (Owner only) - Remove property listing

### 📅 Bookings (`/api/bookings`)
*   `POST /` - Private (Tenant only) - Request a property booking
*   `GET /` - Private (Tenant/Owner) - Tenant fetches their requests; Owner fetches requests for their properties
*   `PUT /:id` - Private (Owner only) - Update status: `pending`, `accepted`, `rejected`, `completed`

### ❤️ Favorites (`/api/favorites`)
*   `GET /` - Private (Tenant only) - Fetch tenant's wishlist favorites
*   `POST /` - Private (Tenant only) - Add house to favorites list
*   `DELETE /:id` - Private (Tenant only) - Remove house from favorites (where `:id` matches House ID)

### 💬 Reviews (`/api/reviews`)
*   `POST /` - Private (Tenant only) - Submit review comment and 1-5 star rating
*   `GET /:houseId` - Public - Fetch all reviews written for a specific property

---

## 🚀 Setup & Local Execution Guide

### Prerequisites
*   Node.js (v18.x or above) installed locally.
*   A MongoDB Atlas cloud account and connection URI cluster.

### Step 1: Wipe and Seed Database
Configure the `server/.env` file. Then run:
```bash
cd server
npm install
node seed.js
```
*Note: This command connects to your database, wipes existing records, and seeds 5 Owners, 15 Tenants, 20 detailed properties across multiple cities, bookmarks, and booking visits in various states.*

### Step 2: Launch Backend Server
```bash
# inside server/ folder
npm run dev
```

### Step 3: Compile and Launch React Client
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```
Open your browser to `http://localhost:5173`.

---

## ☁️ Deployment Specifications

*   **Database**: Host on MongoDB Atlas Cloud database clusters. Remember to whitelist incoming connections from all IPs (`0.0.0.0/0`).
*   **Backend Server**: Deploy on Render web service instances (Root directory: `server`, Start command: `node server.js`).
*   **React Web Client**: Deploy on Vercel or Netlify (Root directory: `client`, Build command: `npm run build`, Output folder: `dist`).

---

## 📸 Screenshots Placeholder
*   **Home Search Feed**: `[Insert screenshot of Hero Banner and Filters]`
*   **Property Detail Gallery**: `[Insert screenshot of Slider Gallery and Bookings Panel]`
*   **Owner Analytics dashboard**: `[Insert screenshot of Landlord Analytics Metrics]`
*   **Tenant Bookings Timeline**: `[Insert screenshot of Bookings history log timeline]`

---

## 🔮 Future Improvements Roadmap
1.  **Mapbox SDK**: Integrate active Mapbox or OpenStreetMap map components to plot coordinates as spatial visual markers dynamically.
2.  **AWS S3 Storage**: Swap the local Multer uploads storage folders logic with AWS S3 / Cloudinary cloud SDK file systems.
3.  **Realtime WebSockets Chat**: Add direct message channels linking landlords and tenants within the dashboards.

---

## 👥 Contributors & Authors
*   **Internship Project Team** - Full Stack MERN Developers.
