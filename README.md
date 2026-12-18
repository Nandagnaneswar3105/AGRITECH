# AGRITECH – SMART DIGITAL AGRICULTURE PLATFORM

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) Smart Digital Agriculture Platform connecting **Farmers**, **Customers**, **Agricultural Shops**, **Juice Businesses**, **Goshalas**, **Landowners**, and **Administrators**.

---

## Key Features

- **Role-Based Authentication & Security**: JWT authentication, bcryptjs password hashing, protected routes, profile & password reset flows, and strict blocking of administrator self-registration.
- **Agricultural Marketplace & Deals**: Searchable, filterable marketplace across 11 agricultural categories, farmer profiles, wishlist, customer reviews, and auto-expiring Daily/Weekly/Festival/Bulk/Surplus Deals.
- **Agricultural Market Price Intelligence**: Mandi min/max/modal/average/previous price tracking, Recharts historical & market-comparison charts, and configurable Agmarknet (`data.gov.in`) integration with transparent fallback labeling when live API keys are absent.
- **AI Agricultural Assistance (Gemini API + Safe Offline Fallback)**:
  - **AI Crop Disease Detection**: Image upload / mobile camera capture + symptom analysis with preliminary diagnosis, organic/chemical safety guidance, and saved history.
  - **AI Animal Health Assistant**: Livestock triage for Cows, Buffaloes, Goats, Sheep, and Poultry with emergency warning detection and veterinary referral guidance.
  - **Seasonal Crop Recommendation Engine**: Kharif, Rabi, and Zaid crop planning based on soil, pH, rainfall, temperature, and irrigation.
  - **Smart Agricultural Chatbot**: Multilingual floating assistant.
- **Weather & Climate Intelligence**: Configurable OpenWeatherMap integration with 7-day forecast, agricultural spraying/irrigation alerts, and separate historical rainfall/temperature climate risk indicators.
- **Risk & Market Forecasting**: Estimate-labelled trend insights combining historical prices, weather risks, and verified admin policy announcements.
- **Online Ordering, Atomic Stock & Razorpay Payments**: Shopping cart, promo discounts (`AGRI5`), atomic stock deduction preventing overselling, order lifecycle tracking, and Razorpay test/sandbox signature verification.
- **Agricultural Land Leasing**: Landowner listings, OpenStreetMap location preview, filters, and farmer lease request workflow.
- **Real-Time Communication & Notifications**: Socket.IO buyer-farmer messaging, product enquiries, WhatsApp contact (with farmer consent), message reporting, and live notifications.
- **Complaints & Administrator Dashboard**: Full platform governance, user activation/deactivation, listing moderation, category management, complaint resolution, announcements, and Recharts analytics.
- **Multilingual UI**: Instant switching between **English**, **Telugu (తెలుగు)**, and **Hindi (हिंदी)**.

---

## Project Architecture

```text
AGRITECH/
├── .env.example
├── README.md
├── server/
│   ├── config/          # db.js, cloudinary.js, environment.js
│   ├── controllers/     # auth, user, product, cart, order, payment, land, message, complaint, market, weather, ai, admin
│   ├── middleware/      # authMiddleware, roleMiddleware, uploadMiddleware, errorMiddleware
│   ├── models/          # 19 Mongoose collections
│   ├── routes/          # Express RESTful API routes
│   ├── services/        # aiService, weatherService, marketService, paymentService
│   ├── tests/           # api.test.js integration suite
│   ├── uploads/         # Local image upload fallback directory
│   ├── utils/           # seedData.js, notificationHelper.js
│   ├── package.json
│   └── server.js
└── client/
    ├── src/
    │   ├── components/  # Navbar, Footer, ProductCard, FloatingChatbot, ThreeAgriGlobe
    │   ├── context/     # AuthContext, CartContext, LanguageContext
    │   ├── layouts/     # PublicLayout, DashboardLayout
    │   ├── pages/       # Home, Marketplace, ProductDetails, MarketPrices, Weather, AI pages, LandLeasing, Cart, Checkout, Orders, Messages, Complaints
    │   │   └── dashboards/ # FarmerDashboard, BuyerDashboard, LandownerDashboard, AdminDashboard
    │   ├── routes/      # ProtectedRoute
    │   ├── services/    # api.js (Axios + image URL resolver)
    │   └── utils/       # translations.js (EN, TE, HI)
    ├── package.json
    └── vite.config.js
```

---

## Installation & Startup

### 1. Prerequisites
- **Node.js** v18+ (tested on v26)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/agritech`) or MongoDB Atlas URI

### 2. Configure Environment Variables
Copy `.env.example` into `server/.env` and update any optional external API keys:

```env
MONGO_URI=mongodb://127.0.0.1:27017/agritech
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5174
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=
OPENWEATHER_API_KEY=
AGMARKNET_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

*(Note: When optional third-party keys are left blank, the platform continues to run cleanly with local uploads, Razorpay test sandbox signature verification, and clearly labelled sample reference datasets for weather/mandi prices.)*

### 3. Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```

### 4. Seed Database & Start Backend
The server automatically seeds default categories, sample products, land listings, market prices, announcements, and test accounts (including the administrator account) if the database is empty. You can also run the seed command explicitly:
```bash
cd server
npm run seed
npm run dev
```

### 5. Start Frontend
```bash
cd client
npm run dev
```

Open **http://localhost:5174** in your browser.

---

## Seeded Test Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@agritech.in` | `Admin@12345` |
| **Farmer** | `ramesh.farmer@agritech.in` | `Farmer@123` |
| **Customer** | `anitha.customer@agritech.in` | `Customer@123` |
| **Agricultural Shop** | `shop@agritech.in` | `Shop@123` |
| **Juice Business** | `juice@agritech.in` | `Juice@123` |
| **Goshala** | `goshala@agritech.in` | `Goshala@123` |
| **Landowner** | `suresh.land@agritech.in` | `Land@123` |

---

## API Documentation Summary

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- `GET/POST/PUT/DELETE /api/products`, `POST /api/products/:id/reviews`, `GET /api/products/categories`
- `GET/POST/PUT/DELETE /api/cart`
- `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/farmer-orders`, `PUT /api/orders/:id/status`, `PUT /api/orders/:id/cancel`
- `GET /api/payments/config`, `POST /api/payments/create-order`, `POST /api/payments/verify`, `POST /api/payments/failure`, `POST /api/payments/refund`, `POST /api/payments/webhook`, `GET /api/payments/my-payments`
- `GET/POST/PUT/DELETE /api/lands`, `POST /api/lands/lease-requests`, `PUT /api/lands/lease-requests/:id/status`
- `GET /api/market/prices`, `GET /api/market/comparison`, `GET /api/market/risk-prediction`, `GET /api/market/announcements`
- `GET /api/weather`
- `POST /api/ai/crop-disease`, `POST /api/ai/animal-health`, `POST /api/ai/crop-recommendations`, `POST /api/ai/chat`
- `POST/GET /api/messages`, `POST/GET /api/complaints`
- `GET/PUT/POST /api/admin/*` (Admin-only protected endpoints)

---

## Deployment Guide (Render + Vercel + Razorpay)

### 1. Deploy Backend on Render
The repository includes a pre-configured [render.yaml](render.yaml) Blueprint.
1. Push this repository to GitHub/GitLab.
2. In **Render Dashboard** → **New +** → **Blueprint** (or **Web Service** with Root Directory `server`).
3. Set Build Command: `npm install` and Start Command: `npm start`.
4. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `MONGO_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<strong random secret>`
   - `CLIENT_URL=<your Vercel frontend URL, e.g. https://agritech.vercel.app>`
   - `RAZORPAY_KEY_ID=<rzp_test_...>`
   - `RAZORPAY_KEY_SECRET=<your razorpay key secret>`
   - `RAZORPAY_WEBHOOK_SECRET=<optional webhook secret>`
   - Optional: `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, `AGMARKNET_API_KEY`, `CLOUDINARY_*`
5. Verify health check at `https://<your-render-app>.onrender.com/api/health`.

### 2. Deploy Frontend on Vercel
The `client/` folder includes [client/vercel.json](client/vercel.json) for SPA routing.
1. In **Vercel Dashboard** → **Add New Project** → import your repository.
2. Set **Root Directory** to `client` (Framework Preset: **Vite**).
3. Add Environment Variables in Vercel:
   - `VITE_API_URL=https://<your-render-app>.onrender.com/api`
   - `VITE_SOCKET_URL=https://<your-render-app>.onrender.com`
   - `VITE_RAZORPAY_KEY_ID=<rzp_test_...>`
4. Click **Deploy**, then copy your Vercel URL back into `CLIENT_URL` on Render.

### 3. Configure Razorpay (Test & Live Mode)
1. Sign in to the **Razorpay Dashboard** → **Settings → API Keys** and generate **Test Mode** keys (`rzp_test_...` + Key Secret).
2. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to `server/.env` (local) or Render Environment Variables (production), and `VITE_RAZORPAY_KEY_ID` to `client/.env` / Vercel.
3. Optional: Configure a Razorpay Webhook pointing to `https://<your-render-app>.onrender.com/api/payments/webhook` and set `RAZORPAY_WEBHOOK_SECRET`.
4. If keys are left blank locally, Checkout automatically opens an interactive **Razorpay Test Sandbox Modal** supporting UPI/Card/NetBanking simulation and backend HMAC-SHA256 verification.

---

## Testing

Run the automated backend integration test suite:
```bash
cd server
npm test
```

Build the frontend to verify zero bundling/syntax errors:
```bash
cd client
npm run build
```
