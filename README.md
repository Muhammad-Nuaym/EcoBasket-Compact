# EcoBasket — Sustainable E-Commerce Platform (MERN Stack)

**Tagline:** *Shop Eco-Friendly. Live Sustainably.*

EcoBasket is a full-stack sustainable online shopping platform built with **MongoDB, Express.js, React.js, and Node.js (MERN)**. It enables customers to browse environmentally conscious products, evaluate items using a transparent 100-point **Eco Score** rubric, manage a persistent shopping cart, place Cash on Delivery (COD) orders, track order statuses, and administer products and orders through a role-protected Admin Dashboard.

- **Live Frontend (Vercel):** https://ecobaskets.vercel.app/
- **Live Backend API (Render):** https://ecobasket-backend.onrender.com
- **Repository:** https://github.com/Muhammad-Nuaym/EcoBasket-Compact

---

## 1. Key Features

### Customer Experience
- **Editorial Homepage**: Hero carousel, Shop by Category grid (8 sustainable categories), Featured Products with ratings & Eco Score badges, Sustainability Commitments, Sustainable Living story, and promotional highlights.
- **Product Catalogue & Search**: Displays products from MongoDB with keyword search, category filtering, INR price range filtering, minimum Eco Score filtering, in-stock filter, sorting, and individual product details pages.
- **Transparent 100-Point Eco Score**: Every product displays a 4-pillar sustainability breakdown (Material, Reusability, Packaging, Lifecycle).
- **JWT Authentication**: Customer registration, login, `bcryptjs` password hashing, protected customer routes, and logout.
- **Hybrid Shopping Cart**: Add/remove items, adjust quantities, automatic subtotal/shipping calculation (`₹999+` free shipping, else `₹49`), `localStorage` persistence for guests, and database persistence with automatic guest-cart merge on login.
- **Checkout & Order Tracking**: Shipping address validation, Cash on Delivery (COD), unique Order ID generation (`ECO-YYYY-XXXXXX`), order confirmation, order history, and 5-step order status tracking (`Placed` → `Confirmed` → `Processing` → `Shipped` → `Delivered`).

### Admin Dashboard (Role-Protected)
- **Overview & Analytics**: Total products, registered customers, total orders, order-value totals, order status breakdown, and low-stock alerts.
- **Product & Inventory Management**: Add, edit, and delete products; quick stock adjustments; live Eco Score preview when setting sustainability rubric scores.
- **Order & COD Management**: Filter all customer orders by status, update fulfillment status (`Placed` → `Delivered`) with status history notes, and mark COD payment status (`Pending` → `Paid`).

---

## 2. Technology Stack & Library Purpose

| Layer | Technology / Package | Purpose in EcoBasket |
|---|---|---|
| **Frontend** | `react`, `react-dom`, `vite` | Component-based single-page UI |
| | `react-router-dom` | Client-side routing and protected route guards |
| | `axios` | HTTP client with JWT request interceptor for REST API calls |
| | `lucide-react` | Clean, minimal vector UI icons |
| **Backend** | `express` | REST API routing, controllers, and middleware |
| | `mongoose` | MongoDB ODM for schemas, validation, and relationships |
| | `bcryptjs` | Salted password hashing before saving users to MongoDB |
| | `jsonwebtoken` | Stateless JWT authentication tokens (`Bearer <token>`) |
| | `dotenv` | Loads environment configuration from `.env` |
| | `cors` | Enables cross-origin requests from the React frontend |
| **Database** | `MongoDB` | Stores Users, Products, and Orders |

---

## 3. Transparent 100-Point Eco Score System

EcoBasket avoids vague claims or invented certifications. Every product is evaluated using a 4-pillar rubric stored in MongoDB (`backend/utils/ecoScore.js`):

1. **Material Sustainability (0–30 pts)**: Renewability, organic origin, or post-consumer recycled content.
2. **Reusability & Lifespan (0–30 pts)**: How effectively the item replaces disposable single-use alternatives.
3. **Packaging Impact (0–20 pts)**: Elimination of single-use plastic in retail and shipping packaging.
4. **Lifecycle & Production (0–20 pts)**: Biodegradability, recyclability at end of life, and low-resource production.

`Total Eco Score = Material + Reusability + Packaging + Lifecycle` (0–100, automatically calculated in the Product Mongoose `pre('save')` hook).

---

## 4. Project Structure

```text
EcoBasket-Compact/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile
│   │   ├── cartController.js       # Persistent cart CRUD
│   │   ├── orderController.js      # COD checkout, order tracking, admin stats
│   │   └── productController.js    # Catalogue, search, categories, admin CRUD
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect & adminOnly guards
│   │   └── errorMiddleware.js      # 404 & centralized error handler
│   ├── models/
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   ├── seed/
│   │   └── seedData.js             # Non-destructive seeder for 16 products, 2 users & 2 orders
│   ├── tests/
│   │   ├── deployment.test.js      # Health, CORS, and 404 API tests (node --test)
│   │   └── seed.test.js            # Non-destructive seed verification
│   ├── utils/
│   │   └── ecoScore.js             # Documented 100-pt Eco Score rubric & calculator
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/images/              # Local product & hero photographs (.jpg)
│   ├── src/
│   │   ├── components/             # Navbar, Footer, ProductCard, ProtectedRoute, SafeImage, etc.
│   │   ├── context/                # AuthContext, CartContext, ToastContext
│   │   ├── pages/                  # Home, Shop, ProductDetails, Cart, Checkout, Orders, Admin, Auth
│   │   ├── services/api.js         # Axios instance, VITE_API_URL & JWT interceptor
│   │   ├── utils/currency.js       # INR formatter & ₹999 free-shipping constants
│   │   ├── App.jsx
│   │   ├── index.css               # Forest Green, Sage & Warm Cream design system
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json                 # SPA route rewrite config for Vercel
│   └── package.json
├── documentation/
│   ├── EcoBasket_Complete_Project_Documentation_and_Viva_Guide.md
│   └── EcoBasket_Complete_Project_Documentation_and_Viva_Guide.pdf
├── VIVA_GUIDE.md
└── README.md
```

---

## 5. How the Code Is Organized (Viva Reference)

### Frontend request flow
- `frontend/src/main.jsx` starts React and loads the global stylesheet.
- `frontend/src/App.jsx` defines page URLs and wraps pages in the shared context providers.
- `frontend/src/pages/` contains the screens users visit.
- `frontend/src/components/` contains reusable UI such as the navigation bar and product cards.
- `frontend/src/context/` shares login, cart, and toast state across pages.
- `frontend/src/services/api.js` sends HTTP requests to the Express backend and attaches the saved JWT.

### Backend request flow
- `backend/server.js` creates the Express app, configures middleware, and mounts API routes.
- `backend/routes/` maps each URL and HTTP method to a controller function.
- `backend/controllers/` contains the application logic for accounts, products, carts, and orders.
- `backend/models/` defines the MongoDB document structure and validation rules.
- `backend/middleware/` checks login permissions and handles errors.
- `backend/config/db.js` connects the backend to MongoDB.
- `backend/utils/ecoScore.js` calculates the four-pillar Eco Score.

### Important implementation facts
- Guest carts are saved in browser `localStorage`; signed-in carts are saved in MongoDB.
- Passwords are hashed with `bcryptjs`; the backend returns a JWT after login or registration.
- Checkout uses COD only. The backend calculates prices and shipping from database product data.
- Shipping is ₹49 below ₹999 and free for orders of ₹999 or more.
- Eco Score is an educational sustainability rubric, not an external certification.

## 6. Setup & Running Locally

### Prerequisites
- **Node.js** (v20.19+ or v22.12+) and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### Step 1: Configure & Seed Backend
```bash
cd backend
npm install
# Copy .env.example to .env and adjust values if needed
npm run seed
npm run dev
```
The backend API runs on `http://localhost:5000`.

### Step 2: Configure & Run Frontend
Open a second terminal:
```bash
cd frontend
npm install
# Copy .env.example to .env if needed (defaults to http://localhost:5000/api)
npm run dev
```
The React frontend runs on `http://localhost:5173`.

### Demo Credentials (Created by `npm run seed`)
- **Customer Account**: `customer@ecobasket.com` / `CustomerPassword123`
- **Admin Account**: `admin@ecobasket.com` / `AdminPassword123`

*(Quick-fill buttons are also available on the Login page for effortless demonstration.)*

---

## 7. REST API Documentation (Postman Compatible)

Base URL: `http://localhost:5000/api` (or `https://ecobasket-backend.onrender.com/api` in production)

### System Health (`/api/health`)
- `GET /api/health` — Returns backend API status and MongoDB connection state

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register new customer (`{ name, email, password }`)
- `POST /api/auth/login` — Login & receive JWT token (`{ email, password }`)
- `GET /api/auth/profile` — Get current user profile (**Auth Required**: `Authorization: Bearer <token>`)

### Products (`/api/products`)
- `GET /api/products` — List products (supports `?search=`, `?category=`, `?minPrice=`, `?maxPrice=`, `?minEcoScore=`, `?featured=true`, `?inStock=true`, `?sort=price_asc|price_desc|eco_desc|rating_desc|name_asc`)
- `GET /api/products/categories` — List all 8 categories with product counts
- `GET /api/products/eco-rubric` — View documented 100-point Eco Score rubric
- `GET /api/products/:id` — Get single product details
- `POST /api/products` — Create product (**Admin Required**)
- `PUT /api/products/:id` — Update product / inventory (**Admin Required**)
- `DELETE /api/products/:id` — Delete product (**Admin Required**)

### Shopping Cart (`/api/cart`) — *Auth Required*
- `GET /api/cart` — Get user's cart with populated items, subtotal, and item count
- `POST /api/cart` — Add item to cart (`{ productId, quantity }`)
- `PUT /api/cart/:productId` — Update item quantity (`{ quantity }`)
- `DELETE /api/cart/:productId` — Remove item from cart
- `DELETE /api/cart` — Clear entire cart

### Orders & Admin (`/api/orders`, `/api/admin`) — *Auth Required*
- `POST /api/orders` — Place a COD order from the saved cart (`{ shippingAddress, paymentMethod }`)
- `GET /api/orders/my-orders` — List logged-in customer's previous orders
- `GET /api/orders/:id` — Get single order by Mongo `_id` or `orderId` (Owner or Admin)
- `GET /api/orders` — List all customer orders (**Admin Required**, optional `?status=Placed|Confirmed|Processing|Shipped|Delivered`)
- `PATCH /api/orders/:id/status` — Update order fulfillment status (**Admin Required**, `{ status, note }`)
- `PATCH /api/orders/:id/payment-status` — Update COD payment status (**Admin Required**, `{ paymentStatus }`)
- `GET /api/admin/stats` — Get total products, customers, orders, total order value, status breakdown, and low-stock list (**Admin Required**)

---

## 8. Verification & Testing Instructions

1. **Backend automated tests**: Run `npm test` in `backend/` (`node --test`) to run deployment readiness (`deployment.test.js`) and safe seeding (`seed.test.js`) checks.
2. **Frontend build & lint**: Run `npm run build` and `npm run lint` (`oxlint`) in `frontend/` to verify zero build or lint errors.
3. **Seed & local walkthrough**: Run `npm run seed` and `npm run dev` in `backend/`, then `npm run dev` in `frontend/` and walk through Homepage -> Shop -> Product Details -> Register/Login -> Cart -> COD Checkout -> My Orders -> Admin Dashboard.
