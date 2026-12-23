# EcoBasket Commenting Guide (Viva-Ready Reference)

A simple, table-based guide explaining how the EcoBasket MERN stack project works and what each major file, library, function, and component does.

---

## 1. Technologies and Libraries Used

### Backend (`backend/package.json`)

| Package / Module | Purpose |
| --- | --- |
| `express` | Creates the backend server, defines API routes, and handles HTTP requests/responses. |
| `mongoose` | Connects to MongoDB and defines schemas/models for users, products, and orders. |
| `cors` | Allows the React frontend to communicate safely with the Express backend. |
| `dotenv` | Loads environment variables (such as `MONGO_URI` and `JWT_SECRET`) from `.env`. |
| `bcryptjs` | Hashes passwords before saving to MongoDB and compares passwords during login. |
| `jsonwebtoken` | Creates and verifies signed JWT tokens for user authentication. |
| `crypto` (Node built-in) | Generates random hex codes for readable order IDs like `ECO-2026-A3F9B2`. |
| `path` (Node built-in) | Builds reliable file paths inside the seed script. |
| `node:test`, `node:assert`, `node:http` | Runs backend automated unit and deployment readiness tests without extra packages. |
| `nodemon` (dev) | Restarts the backend server automatically during local development. |

### Frontend (`frontend/package.json`)

| Package / Module | Purpose |
| --- | --- |
| `react` / `react-dom` | Builds the user interface with reusable components and renders it in the browser. |
| `react-router-dom` | Handles page navigation (SPA routing), URL params, and protected routes without full reloads. |
| `axios` | Sends HTTP requests from React to the Express REST API and attaches the JWT header. |
| `lucide-react` | Provides clean SVG icons across buttons, forms, navigation, and dashboards. |
| `vite` / `@vitejs/plugin-react` | Runs the fast local dev server, compiles JSX, and builds production files. |
| `oxlint` (dev) | Checks React/JavaScript code for common mistakes and hook rule violations. |

---

## 2. Main Backend and Frontend Files

### Backend Files

| File | Purpose |
| --- | --- |
| `backend/server.js` | Starts the Express app, configures CORS/JSON parsing, mounts API routes, and connects to MongoDB. |
| `backend/config/db.js` | Connects to MongoDB using `MONGO_URI` and stops startup if the connection fails. |
| `backend/models/User.js` | Stores user accounts, roles (`customer`/`admin`), hashed passwords, and saved carts. |
| `backend/models/Product.js` | Stores product details, stock, category enum, and 4-pillar Eco Score breakdown. |
| `backend/models/Order.js` | Stores Cash on Delivery (COD) orders, item snapshots, totals, and status history. |
| `backend/middleware/authMiddleware.js` | Verifies JWT tokens (`protect`) and blocks non-admins (`adminOnly`). |
| `backend/middleware/errorMiddleware.js` | Handles unknown routes (`notFound`) and returns consistent JSON errors (`errorHandler`). |
| `backend/utils/ecoScore.js` | Stores the 100-point rubric, calculates `ecoScore`, and assigns letter grades. |
| `backend/controllers/authController.js` | Handles registration, login, and returning the logged-in user's profile. |
| `backend/controllers/productController.js` | Handles product filtering, categories, rubric, details, and admin CRUD. |
| `backend/controllers/cartController.js` | Manages the persistent MongoDB shopping cart for signed-in users. |
| `backend/controllers/orderController.js` | Creates COD orders, tracks status/payment updates, and computes admin stats. |
| `backend/routes/*.js` | Maps URL endpoints (`/api/auth`, `/api/products`, `/api/cart`, `/api/orders`, `/api/admin`) to controllers. |
| `backend/seed/seedData.js` | Safely inserts demo users, 16 sample products, and 2 sample orders without deleting existing data. |
| `backend/tests/deployment.test.js` | Verifies health endpoints, CORS origin filtering, and 404 JSON responses. |
| `backend/tests/seed.test.js` | Verifies that seeding never calls `deleteMany` and skips duplicates on re-run. |

### Frontend Files

| File | Purpose |
| --- | --- |
| `frontend/index.html` | Base HTML page containing the `<div id="root">` mount point and fonts. |
| `frontend/vite.config.js` | Enables the React plugin for Vite dev server and production builds. |
| `frontend/src/main.jsx` | Mounts the React `App` component inside `#root`. |
| `frontend/src/App.jsx` | Configures React Router routes and wraps the app in `Toast`, `Auth`, and `Cart` providers. |
| `frontend/src/index.css` | Global theme variables (colors, fonts, shadows), reusable UI classes, and responsive media queries. |
| `frontend/src/services/api.js` | Shared Axios instance that auto-attaches `Authorization: Bearer <token>` and exports API helpers. |
| `frontend/src/utils/currency.js` | Formats INR currency values and defines the free shipping threshold (₹999) and fee (₹49). |
| `frontend/src/context/AuthContext.jsx` | Stores login state, user info, JWT token, `login`, `register`, and `logout`. |
| `frontend/src/context/CartContext.jsx` | Manages guest carts (`localStorage`) and logged-in carts (MongoDB), merging them on login. |
| `frontend/src/context/ToastContext.jsx` | Displays temporary popup notifications for success and error messages. |
| `frontend/src/components/Navbar.jsx` | Sticky header with search bar, category dropdown, auth buttons, and live cart badge. |
| `frontend/src/components/Footer.jsx` | Bottom site navigation, categories, support links, and contact details. |
| `frontend/src/components/ProductCard.jsx` | Reusable card showing product photo, Eco Score, price, stock, and Add to Cart button. |
| `frontend/src/components/ProtectedRoute.jsx` | Redirects guests to `/login` and blocks regular users from `/admin`. |
| `frontend/src/components/SafeImage.jsx` | Shows a local fallback image when a product image URL fails to load. |
| `frontend/src/components/BrandLogo.jsx` | Renders the inline SVG EcoBasket emblem, wordmark, and tagline. |
| `frontend/src/components/SectionDecor.jsx` | Draws decorative curved SVG section dividers and botanical leaf accents. |
| `frontend/src/components/AuthBenefitsStrip.jsx` | Shared sustainability strip displayed below Login and Register forms. |
| `frontend/src/components/admin/*.jsx` | Three modular tabs for the Admin Dashboard (`Overview`, `Products`, `Orders`). |
| `frontend/src/pages/*.jsx` | Individual screens for Home, Shop, Product Details, Cart, Checkout, Orders, Order Detail, Login, Register, Profile, Admin, About, and Policy pages. |

---

## 3. Important Functions and Components

| Name | Location | What It Does |
| --- | --- | --- |
| `connectDB()` | `backend/config/db.js` | Connects Mongoose to MongoDB using `MONGO_URI`. |
| `getAllowedOrigins()` | `backend/server.js` | Splits `CLIENT_URL` into a clean array of approved frontend URLs for CORS. |
| `protect()` | `backend/middleware/authMiddleware.js` | Reads and verifies the JWT token, then sets `req.user`. |
| `adminOnly()` | `backend/middleware/authMiddleware.js` | Checks `req.user.role === 'admin'` before allowing admin actions. |
| `calculateEcoScore()` | `backend/utils/ecoScore.js` | Clamps the 4 sustainability scores and adds them into a 0–100 total. |
| `registerUser()` / `loginUser()` | `backend/controllers/authController.js` | Creates customer accounts or checks passwords and issues JWT tokens. |
| `formatCartResponse()` | `backend/controllers/cartController.js` | Populates cart product details, removes deleted products, and computes totals. |
| `createOrder()` | `backend/controllers/orderController.js` | Validates address/COD/stock on the server, saves the order, reduces stock, and clears the cart. |
| `getProducts()` | `backend/controllers/productController.js` | Builds a dynamic MongoDB query from search, category, price, Eco Score, stock, and sort filters. |
| `getAdminStats()` | `backend/controllers/orderController.js` | Uses `Promise.all` to fetch KPI counts, revenue, low-stock items, and recent orders in parallel. |
| `AuthProvider` / `useAuth()` | `frontend/src/context/AuthContext.jsx` | Verifies saved JWT on startup and shares user session actions across all pages. |
| `CartProvider` / `useCart()` | `frontend/src/context/CartContext.jsx` | Supports both guest and database carts and merges guest items upon login. |
| `ToastProvider` / `useToast()` | `frontend/src/context/ToastContext.jsx` | Shows up to 3 temporary notifications and auto-removes each after 3.2 seconds. |
| `ProtectedRoute` | `frontend/src/components/ProtectedRoute.jsx` | Guards customer-only and admin-only routes in React Router. |
| `formatINR()` / `getShippingCost()` | `frontend/src/utils/currency.js` | Formats Rupee prices and applies free shipping at ₹999 or above. |

---

## 4. Overall Frontend–Backend–Database Communication Flow

```mermaid
flowchart LR
    U[User Browser / React UI] -->|Action / Click| C[Context & Pages]
    C -->|HTTP Request + JWT| A[Axios Client: api.js]
    A -->|REST API Call| R[Express Routes]
    R -->|protect / adminOnly| M[Auth Middleware]
    M --> K[Controllers]
    K -->|Mongoose Query| D[(MongoDB Database)]
    D -->|Documents| K
    K -->|JSON Response| A
    A -->|Updated Data| C
    C -->|Re-render| U
```

### Example Request Flow (Placing a COD Order)

| Step | Layer | Action |
| --- | --- | --- |
| 1 | Frontend Page | User fills shipping address and clicks **Place Order** on `CheckoutPage.jsx`. |
| 2 | API Service | `orderAPI.create()` sends `POST /api/orders` with the JWT attached by `api.js`. |
| 3 | Route & Auth | `orderRoutes.js` runs `protect` middleware to verify the JWT and set `req.user`. |
| 4 | Controller | `createOrder()` checks stock/prices from MongoDB, computes shipping/total, saves the order, decrements stock with `$inc`, and empties `user.cart`. |
| 5 | Frontend Update | `CheckoutPage` calls `refreshCart()` to update the navbar badge and redirects to `/orders/:id?confirmed=true`. |

---

## 5. Important Programming Concepts Used

| Concept | Where It Is Used | Simple Explanation |
| --- | --- | --- |
| **REST API** | `backend/routes/*.js` | Standard HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) perform actions on resources. |
| **Middleware** | `authMiddleware.js`, `errorMiddleware.js` | Functions that run between receiving a request and sending a response (auth checks, error handling). |
| **JWT Authentication** | `authController.js`, `authMiddleware.js`, `api.js` | Signed token proves who the user is on each protected request without server sessions. |
| **Password Hashing** | `backend/models/User.js` (`bcryptjs`) | Passwords are stored as salted hashes, never plain text. |
| **Mongoose Hooks** | `User.js`, `Product.js` (`pre('save')`) | Automatically hashes passwords or recalculates `ecoScore` whenever a record is saved. |
| **ObjectId References & Populate** | `User.cart.product`, `Order.user` | Links documents across collections and loads related fields using `.populate()`. |
| **Snapshots** | `Order.items` | Copies product name, image, and price into each order so past orders never change. |
| **React Components & Props** | `ProductCard`, `InfoPage`, `BrandLogo`, admin tabs | Splits UI into reusable blocks that receive data via props. |
| **React Hooks** | `useState`, `useEffect`, `useCallback`, `useRef` | Manages local state, API calls/timers, stable callbacks, and DOM references. |
| **Context API** | `AuthContext`, `CartContext`, `ToastContext` | Shares global state across the app without passing props through every layer. |
| **Debouncing** | `ShopPage.jsx` | Waits 200ms after typing stops before calling the search API. |
| **Parallel Requests** | `HomePage.jsx`, `AdminDashboardPage.jsx`, `getAdminStats()` | Uses `Promise.all` to fetch independent data at the same time. |
| **Idempotent Seeding** | `backend/seed/seedData.js` | Checks if each record already exists so re-running never deletes data or creates duplicates. |
| **Mock Testing** | `backend/tests/seed.test.js` | Temporarily replaces Mongoose methods with in-memory `Map` objects to test safely without a database. |

---

## 6. Folder Structure

```text
EcoBasket-main/
├── backend/                     # Node.js + Express + MongoDB REST API
│   ├── config/db.js             # MongoDB connection setup
│   ├── controllers/             # Request handling and business logic
│   ├── middleware/              # JWT auth, admin check, 404 & error handlers
│   ├── models/                  # Mongoose schemas (User, Product, Order)
│   ├── routes/                  # API endpoint definitions
│   ├── seed/seedData.js         # Safe sample data script
│   ├── tests/                   # Automated Node test suites
│   ├── utils/ecoScore.js        # 100-point Eco Score rubric & calculator
│   ├── server.js                # Main backend entry point
│   └── package.json             # Backend scripts and dependencies
│
├── frontend/                    # React + Vite single-page application
│   ├── public/images/           # Local product and hero photographs
│   ├── src/
│   │   ├── components/          # Shared UI components (Navbar, Footer, ProductCard, etc.)
│   │   │   └── admin/           # Admin dashboard tab components
│   │   ├── context/             # Global Context providers (Auth, Cart, Toast)
│   │   ├── pages/               # Full screen page components
│   │   ├── services/api.js      # Axios client and API endpoint helpers
│   │   ├── utils/currency.js    # INR formatting and shipping fee helpers
│   │   ├── App.jsx              # Routes and context provider wiring
│   │   ├── index.css            # Global styles and responsive rules
│   │   └── main.jsx             # React DOM entry point
│   ├── index.html               # HTML template with #root mount element
│   ├── vite.config.js           # Vite configuration
│   ├── vercel.json              # SPA rewrite rule for Vercel deployment
│   └── package.json             # Frontend scripts and dependencies
│
└── EcoBasket_Commenting_Guide.md  # This beginner-friendly viva guide
```
