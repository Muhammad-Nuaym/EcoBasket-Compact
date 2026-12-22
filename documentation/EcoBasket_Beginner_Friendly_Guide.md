# EcoBasket – Beginner-Friendly Learning & Viva Guide

**Project Name:** EcoBasket – Sustainable E-Commerce Platform  
**Tagline:** *"Shop Eco-Friendly. Live Sustainably."*  
**Technology Stack:** MERN Stack (MongoDB Atlas, Express.js, React.js, Node.js) + Vite & Axios  
**Repository:** https://github.com/Muhammad-Nuaym/EcoBasket-Compact  
**Live Frontend (Vercel):** https://ecobaskets.vercel.app/  
**Live Backend (Render):** https://ecobasket-backend.onrender.com  

---

## 1. Project Introduction

### What is EcoBasket?
**EcoBasket** is a full-stack sustainable online shopping web application built specifically for Indian shoppers, with all prices shown in **Indian Rupees (`₹`)**. Just like standard e-commerce websites, visitors can browse eco-friendly products across categories, inspect product sustainability details, manage a shopping cart, and place home-delivery orders using **Cash on Delivery (COD)**.

### What Problem Does It Solve?
Everyday online stores often use vague marketing words such as *"Green"*, *"Natural"*, or *"Eco"* without explaining why a product is sustainable. In addition, many beginner shopping apps lose a visitor's shopping cart if they have not logged in yet, or trust prices calculated only in the browser.

EcoBasket solves these issues cleanly:
1. **Transparent 100-Point Eco Score:** Every product displays a score out of 100 split across four clear pillars (*Material*, *Reusability*, *Packaging*, and *Lifecycle*). *(Note: This Eco Score is an educational, project-defined scoring system created for transparency inside EcoBasket—not an official government or external certification.)*
2. **Guest-to-Database Shopping Cart:** Visitors can add items to a cart immediately without logging in; those items are saved locally in browser `localStorage` and automatically merged into MongoDB when they sign in or create an account.
3. **Trusted Server-Side COD Checkout:** When placing an order, the Express backend reads authoritative product prices and stock from MongoDB rather than trusting totals sent by the browser.

### What is Its Purpose?
The purpose of EcoBasket is twofold: to provide a practical, easy-to-understand eco-friendly e-commerce storefront, and to demonstrate how a complete **MERN Stack** web application connects React UI pages, REST APIs, JWT authentication, role-based authorization, and a cloud NoSQL database cleanly from end to end.

### Who Uses the Application?
- **Guest Visitors:** Open the website, browse featured items and categories, search and filter products, inspect Eco Score breakdowns, and manage a browser-stored shopping cart.
- **Registered Customers:** Sign in to keep a persistent cart synced in MongoDB, place Cash on Delivery orders, view past order history, and track 5-step delivery updates.
- **Store Administrators (Admins):** Access the protected Admin Dashboard (`/admin`) to view store metrics, add/edit/delete products, update inventory counts, advance order statuses, and record COD cash collection.

### Main Features (Six Core Modules)
1. **Registration & Login:** JWT authentication, `bcryptjs` password hashing, and customer/admin demo buttons.
2. **Product Browsing & Details:** 8 categories, 16 seeded products, search, filters, sorting, and 4-pillar Eco Score details.
3. **Shopping Cart:** Guest `localStorage` cart, logged-in MongoDB cart, quantity controls, auto-merge on login, and `₹999+` shipping meter.
4. **COD Checkout:** Delivery validation, `₹49` delivery below `₹999` (free at `₹999+`), and server-side stock deduction.
5. **Order History & Tracking:** Unique `ECO-YYYY-XXXXXX` IDs, 5-stage progress tracker, and status history notes.
6. **Basic Admin Management:** 3-tab dashboard for store overview, product/stock CRUD, and order/COD payment management.

### Why Was the MERN Stack Selected?
**MERN** stands for **MongoDB, Express.js, React.js, and Node.js**. It was chosen because every layer—browser UI, server logic, and JSON database documents—uses **JavaScript and JSON**, keeping data flow clean and easy to learn.

---

## 2. Complete Folder Structure

EcoBasket is organized into two main top-level application folders (`backend/` and `frontend/`) plus project documentation files at the root.

### 2.1 Backend Structure (`backend/`)

```text
backend/                              # Node.js + Express REST API server
├── config/db.js                      # Connects Mongoose to MongoDB (MONGO_URI)
├── controllers/                      # Business logic executed for each API route
│   ├── authController.js             # Registration, login, JWT creation, profile
│   ├── productController.js          # Product listing, filters, categories, CRUD
│   ├── cartController.js             # Logged-in MongoDB cart read/add/update/clear
│   └── orderController.js            # COD order creation, tracking, admin stats
├── middleware/                       # Request checks and error formatting
│   ├── authMiddleware.js             # protect (JWT check) & adminOnly (role check)
│   └── errorMiddleware.js            # notFound (404) & errorHandler JSON formatter
├── models/                           # Mongoose schemas mapping to MongoDB collections
│   ├── User.js                       # Accounts, password hashing hook, embedded cart
│   ├── Product.js                    # Product fields, 8 categories, Eco Score hook
│   └── Order.js                      # Order snapshots, COD payment, status history
├── routes/                           # Express URL routers
│   ├── authRoutes.js                 # /api/auth/*
│   ├── productRoutes.js              # /api/products/*
│   ├── cartRoutes.js                 # /api/cart/*
│   ├── orderRoutes.js                # /api/orders/*
│   └── adminRoutes.js                # /api/admin/stats
├── seed/seedData.js                  # Non-destructive starter data loader
├── tests/                            # Node built-in test suite (node --test)
│   ├── deployment.test.js            # Tests /, /api/health, CORS, 404 responses
│   └── seed.test.js                  # Tests safe non-destructive seeding
├── utils/ecoScore.js                 # 4-pillar Eco Score rubric & clamp calculator
├── .env.example                      # Sample backend environment variable names
├── package.json                      # Backend scripts and dependencies
└── server.js                         # Main Express entry point and middleware setup
```

### 2.2 Frontend & Root Structure (`frontend/` & root docs)

```text
frontend/                             # React + Vite single-page application
├── public/images/                    # Local product, category, and hero photos
├── src/
│   ├── components/                   # Reusable UI pieces across pages
│   │   ├── admin/                    # AdminOverviewTab, AdminProductsTab, AdminOrdersTab
│   │   ├── AuthBenefitsStrip.jsx     # Bottom sustainability strip on Login/Register
│   │   ├── BrandLogo.jsx             # SVG basket-and-leaf emblem and wordmark
│   │   ├── Footer.jsx                # Site footer with quick links & contact info
│   │   ├── Navbar.jsx                # Sticky top bar, Shop dropdown, search, cart badge
│   │   ├── ProductCard.jsx           # Reusable product tile with Eco Score & Add button
│   │   ├── ProtectedRoute.jsx        # Blocks guests / non-admins from private routes
│   │   ├── SafeImage.jsx             # Falls back to default photo if an image fails
│   │   └── SectionDecor.jsx          # Wave section dividers & botanical accents
│   ├── context/                      # Global React state shared across pages
│   │   ├── AuthContext.jsx           # User session, JWT persistence, login/register
│   │   ├── CartContext.jsx           # Guest/DB cart state & auto-merge on login
│   │   └── ToastContext.jsx          # Floating success/error toast alerts
│   ├── pages/                        # Full screens mapped to React Router URLs
│   │   ├── HomePage.jsx              # / (Hero, categories, featured products, promos)
│   │   ├── ShopPage.jsx              # /shop (Search, filters, sorting)
│   │   ├── ProductDetailsPage.jsx    # /products/:id (Specs, Eco bars, related)
│   │   ├── CartPage.jsx              # /cart (Cart items, +/- qty, free shipping bar)
│   │   ├── CheckoutPage.jsx          # /checkout (Address validation & COD summary)
│   │   ├── OrdersPage.jsx            # /orders (Customer's past orders list)
│   │   ├── OrderDetailPage.jsx       # /orders/:id (5-step progress & timeline)
│   │   ├── AdminDashboardPage.jsx    # /admin (Coordinates the 3 admin tab views)
│   │   ├── LoginPage.jsx             # /login (Sign-in form + demo buttons)
│   │   ├── RegisterPage.jsx          # /register (New customer sign-up)
│   │   ├── ProfilePage.jsx           # /profile (User summary & quick links)
│   │   ├── AboutPage.jsx             # /about (Sustainability mission & live rubric)
│   │   └── InfoPage.jsx              # /privacy & /terms policy pages
│   ├── services/api.js               # Central Axios instance & REST API helpers
│   ├── utils/currency.js             # formatINR() & ₹999/₹49 shipping helpers
│   ├── App.jsx                       # Context providers, Navbar/Footer, 14 Routes
│   ├── index.css                     # Color palette, cards, grids, responsive styles
│   └── main.jsx                      # React DOM entry point mounting <App />
├── vercel.json                       # SPA rewrite rule for page refreshes on Vercel
├── .env.example                      # Sample VITE_API_URL template
└── package.json                      # Frontend scripts (dev, build, lint) & packages

documentation/                        # Generated Markdown & PDF guides
README.md & VIVA_GUIDE.md             # Project overview, API summary & viva notes
```

### How Key Folders Connect Together
- **`frontend/src/main.jsx` -> `App.jsx` -> `pages/` & `components/`:** Renders screens in the browser and reads shared state from `context/`.
- **`frontend/src/services/api.js`:** Acts as the bridge from React pages/contexts to Express API endpoints, automatically attaching the JWT token on every request.
- **`backend/server.js` -> `routes/` -> `middleware/` -> `controllers/` -> `models/` -> `config/db.js`:** Receives HTTP requests, verifies authentication and roles, runs business logic, and stores or retrieves documents in MongoDB Atlas.

---

## 3. Technology Stack

| Technology | Purpose | Where It Is Used |
|---|---|---|
| **JavaScript (ES6+)** | Single programming language across frontend, backend, and JSON data | Entire `frontend/src/` and `backend/` codebase |
| **React (`react`, `react-dom`)** | Builds interactive user interfaces using reusable components and hooks (`useState`, `useEffect`) | `frontend/src/main.jsx`, `App.jsx`, `pages/`, `components/`, `context/` |
| **Vite (`vite`)** | Fast local development server (port `5173`) and production bundler (`dist/`) | `frontend/package.json`, `frontend/vite.config.js` |
| **React Router (`react-router-dom`)** | Client-side navigation across 14 URL routes without refreshing the browser | `frontend/src/App.jsx`, `ProtectedRoute.jsx`, `Navbar.jsx`, pages |
| **Axios (`axios`)** | HTTP client sending REST requests to the backend and injecting JWT headers via an interceptor | `frontend/src/services/api.js` |
| **Lucide React (`lucide-react`)** | Lightweight vector UI icons (cart, leaf, lock, truck, search, trash) | `Navbar.jsx`, `ProductCard.jsx`, `AdminDashboardPage`, pages |
| **Node.js** | JavaScript runtime environment executing the Express server and `node --test` checks | Runs `backend/server.js` and `backend/tests/*.test.js` |
| **Express (`express`)** | Web framework handling REST API routing, JSON parsing, and middleware flow | `backend/server.js` and `backend/routes/*.js` |
| **MongoDB & MongoDB Atlas** | Cloud NoSQL document database storing `users`, `products`, and `orders` | Connected via `MONGO_URI` in `backend/config/db.js` |
| **Mongoose (`mongoose`)** | Object Data Modeling (ODM) library enforcing schemas, validation, refs, and `pre('save')` hooks | `backend/models/User.js`, `Product.js`, `Order.js` |
| **JWT (`jsonwebtoken`)** | Issues and verifies signed authentication tokens for stateless login sessions | `backend/controllers/authController.js` & `middleware/authMiddleware.js` |
| **bcryptjs (`bcryptjs`)** | Hashes passwords with salt (`genSalt(10)`) before saving and compares login passwords safely | `backend/models/User.js` |
| **CORS (`cors`)** | Controls which frontend origins (Vercel URL / `localhost:5173`) can call the backend API | Configured dynamically in `backend/server.js` using `CLIENT_URL` |
| **dotenv (`dotenv`)** | Loads environment variables from `.env` files into `process.env` | Loaded at startup in `backend/server.js` and `seed/seedData.js` |
| **Oxlint (`oxlint`)** | Fast JavaScript/React static code linter checking syntax and React rules | Configured in `frontend/package.json` (`npm run lint`) |

> **Library vs. Framework (Quick Viva Concept):** React and Axios are **libraries**—our own code decides when to call their functions. Express.js is a **framework**—it owns the incoming HTTP request lifecycle and executes our registered routes and middleware automatically.

---

## 4. Architecture and Workflows

### 4.1 System Architecture (3-Tier MERN Architecture)

EcoBasket separates the user interface, business logic, and permanent storage into three layers so each part is secure and easy to maintain:

```text
+-------------------------------------------------------------------+
|  1. React Frontend (Client) — Vercel (ecobaskets.vercel.app)      |
|  Pages, Reusable Components, Context API (Auth, Cart, Toast)      |
|  Axios client (frontend/src/services/api.js) adds Bearer JWT      |
+---------------------------------+---------------------------------+
                                  |  HTTPS JSON Requests / Responses
                                  v
+-------------------------------------------------------------------+
|  2. Express / Node.js Backend — Render (ecobasket-backend...)     |
|  CORS check -> Routes -> Middleware (protect, adminOnly)          |
|  Controllers (Auth, Products, Cart, Orders & Server COD Totals)   |
+---------------------------------+---------------------------------+
                                  |  Mongoose Schemas & Queries
                                  v
+-------------------------------------------------------------------+
|  3. MongoDB Database — MongoDB Atlas Cloud                        |
|  3 Collections:  users   |   products   |   orders                |
+-------------------------------------------------------------------+
```

### 4.2 Customer Workflow

```text
[Open Website] -> [Register / Login] -> [Browse Products] -> [Add to Cart] -> [Checkout] -> [Place COD Order] -> [View Orders]
```

1. **Open Website:** Browser downloads React SPA from Vercel; `HomePage` fetches featured products and 8 category counts.
2. **Browse Products & Details:** Customer filters on `/shop`, opens `/products/:id` to inspect sustainability specs and the 100-point Eco Score.
3. **Add to Cart:** Guests save items in `localStorage`; logged-in users save items to `User.cart` in MongoDB via `/api/cart`.
4. **Register / Login:** Signing in issues a JWT, saves it in `localStorage`, and `CartContext` automatically merges guest cart items into MongoDB.
5. **Checkout & Place COD Order:** Customer enters shipping address on `/checkout`. `orderController.createOrder` computes authoritative totals and `₹49`/free shipping on the server, creates the order (`ECO-YYYY-XXXXXX`), deducts product stock, and clears the cart.
6. **View Orders:** Customer views `/orders` and tracks the 5-step progress bar (`Placed` -> `Confirmed` -> `Processing` -> `Shipped` -> `Delivered`) on `/orders/:id`.

### 4.3 Admin Workflow

```text
[Admin Login] -> [Admin Dashboard] -> [Manage Products] -> [View Orders] -> [Update Order Status & COD Payment]
```

1. **Admin Login:** Admin signs in at `/login` (role `'admin'`), and `LoginPage` automatically redirects to `/admin`. Both `ProtectedRoute` (`adminOnly`) and backend middleware (`protect` + `adminOnly`) guard access.
2. **Admin Dashboard (`/admin`):** `AdminDashboardPage` loads `AdminOverviewTab` showing total products, registered customers, total orders, total order value, status counts, low-stock alerts (`<= 10`), and recent orders.
3. **Manage Products:** Inside `AdminProductsTab`, the admin creates new items, edits existing items (with live Eco Score preview), adjusts inventory using `-`/`+`, or deletes items.
4. **View & Update Orders:** Inside `AdminOrdersTab`, the admin filters orders by status, updates fulfillment stages (`Placed` -> `Delivered`), and marks COD payment status (`Pending` -> `Paid`) once cash is collected.

---

## 5. Frontend Explanation

### How the React Application Starts
1. The browser loads `frontend/index.html`, which includes `<div id="root"></div>` and runs `frontend/src/main.jsx`.
2. `main.jsx` imports `index.css` (EcoBasket's Forest Green, Sage, and Warm Cream theme) and calls `createRoot(...).render(<App />)`.
3. `frontend/src/App.jsx` wraps the entire app in `<BrowserRouter>` and three Context Providers in a deliberate order:
   - `<ToastProvider>` (outermost, so any component or context can show popup alerts)
   - `<AuthProvider>` (manages user identity and JWT token)
   - `<CartProvider>` (placed **inside** `AuthProvider` so it can read `isAuthenticated` to switch between `localStorage` and MongoDB).
4. Inside those providers, `App.jsx` renders the persistent `<Navbar />`, `<Routes>` with 14 page routes, and the `<Footer />`.

### Pages vs. Components
- **Pages (`frontend/src/pages/`):** Complete screen views rendered for a specific URL route—for example, `HomePage.jsx` (`/`), `ShopPage.jsx` (`/shop`), `ProductDetailsPage.jsx` (`/products/:id`), `CartPage.jsx` (`/cart`), `CheckoutPage.jsx` (`/checkout`), `OrdersPage.jsx` (`/orders`), `OrderDetailPage.jsx` (`/orders/:id`), `AdminDashboardPage.jsx` (`/admin`), `LoginPage.jsx` (`/login`), `RegisterPage.jsx` (`/register`), `ProfilePage.jsx` (`/profile`), `AboutPage.jsx` (`/about`), and `InfoPage.jsx` (`/privacy`, `/terms`).
- **Components (`frontend/src/components/`):** Smaller reusable UI blocks shared across pages—for example, `ProductCard.jsx` (reused on Home, Shop, and Related Products), `Navbar.jsx`, `Footer.jsx`, `SafeImage.jsx` (replaces broken URLs with `/images/cotton-tote.jpg`), `BrandLogo.jsx`, `AuthBenefitsStrip.jsx`, `ProtectedRoute.jsx`, and the three modular admin tabs inside `components/admin/` (`AdminOverviewTab.jsx`, `AdminProductsTab.jsx`, `AdminOrdersTab.jsx`).

### How Routing & Access Guards Work
React Router maps each browser path inside `<Routes>` in `App.jsx`. Private routes (`/checkout`, `/orders`, `/orders/:id`, `/profile`) are wrapped inside `<ProtectedRoute>`, which waits while `AuthContext` verifies any saved JWT, redirects guests to `/login` (saving the original destination in router `state.from`), and blocks non-admins when `<ProtectedRoute adminOnly>` wraps `/admin`.

### How Core Frontend Features Execute
- **Registration & Login (`RegisterPage.jsx`, `LoginPage.jsx`, `AuthContext.jsx`):** Forms validate fields locally (password length `>= 6`, password confirmation match) and call `register()` or `login()` from `AuthContext`. Returned `user` and `token` are stored in `localStorage` (`ecobasket_token`, `ecobasket_user`). On app reload, `AuthContext`'s `useEffect` verifies the token with `GET /api/auth/profile`.
- **Displaying Products (`HomePage.jsx`, `ShopPage.jsx`, `ProductDetailsPage.jsx`):** `HomePage` fetches featured items and category counts in parallel using `Promise.all()`. `ShopPage` keeps `category` and `search` synced with URL query parameters (`useSearchParams`) and waits 200 ms after typing before querying `productAPI.getAll()` (debouncing) to avoid excessive API calls. `ProductDetailsPage` fetches one item via `:id` (`useParams`) and renders its 4-pillar Eco Score progress bars.
- **Shopping Cart (`CartContext.jsx`, `CartPage.jsx`):** `CartContext` exposes `cart`, `addToCart`, `updateQuantity`, `removeItem`, `clearCart`, and `refreshCart`. Guests save to `ecobasket_guest_cart` in `localStorage`; signed-in users sync directly with `/api/cart`. `CartPage` displays the `₹999` free-shipping progress bar using `utils/currency.js`.
- **Checkout & Orders (`CheckoutPage.jsx`, `OrdersPage.jsx`, `OrderDetailPage.jsx`):** `CheckoutPage` pre-fills name and email from `user`, validates phone and address inputs (`validateForm`), submits `{ shippingAddress, paymentMethod: 'COD' }` to `orderAPI.create()`, refreshes the emptied cart, and navigates to `/orders/:id?confirmed=true`. `OrdersPage` lists the user's orders (`getMyOrders`), and `OrderDetailPage` renders the 5-step progress tracker.
- **Admin Dashboard (`AdminDashboardPage.jsx` + `components/admin/*`):** `AdminDashboardPage` fetches `adminAPI.getStats()`, `productAPI.getAll({})`, and `orderAPI.getAllAdmin()` in parallel and passes state/handlers cleanly to `AdminOverviewTab`, `AdminProductsTab`, and `AdminOrdersTab`.
- **API Requests (`frontend/src/services/api.js`):** All API endpoints are grouped cleanly into `authAPI`, `productAPI`, `cartAPI`, `orderAPI`, and `adminAPI` using one Axios instance pointing to `VITE_API_URL` (default `http://localhost:5000/api`). An Axios request interceptor automatically attaches `Authorization: Bearer <token>` from `localStorage`.

---

## 6. Backend Explanation

### How the Express Server Starts (`backend/server.js`)
1. Loads environment configuration via `dotenv.config()`.
2. Creates `const app = express()`, sets `trust proxy` (for Render), configures dynamic **CORS** origin checks against `CLIENT_URL`, and enables `express.json()` and `express.urlencoded()`.
3. Registers `GET /` and `GET /api/health` (reporting whether Mongoose `readyState === 1` -> `'connected'`), mounts the 5 route modules (`/api/auth`, `/api/products`, `/api/cart`, `/api/orders`, `/api/admin`), and registers `notFound` + `errorHandler` last.
4. Inside `startServer()`, verifies `JWT_SECRET` is configured, awaits `connectDB()`, and calls `app.listen(PORT)`. *(When imported by test files, `if (require.main === module)` skips binding a network port.)*

### How MongoDB Connects (`backend/config/db.js`)
`connectDB()` reads and trims `process.env.MONGO_URI`. If missing, it exits cleanly with code `1`. Otherwise, it calls `mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })` and logs the connected host and database name without ever logging credentials.

### Routes, Middleware, Controllers & Models (Separation of Responsibilities)
Think of an incoming request like entering a secure office building:
1. **Routes (`backend/routes/`):** Map URL paths and HTTP methods to handler functions (for example, `router.post('/', createOrder)` in `orderRoutes.js`).
2. **Middleware (`backend/middleware/`):** Runs *before* protected controllers or *after* errors:
   - `protect` reads `Authorization: Bearer <token>`, verifies it with `jwt.verify(token, process.env.JWT_SECRET)`, loads `User` without `password`, and attaches `req.user` (returning `401` on failure).
   - `adminOnly` checks `req.user && req.user.role === 'admin'`, returning `403 Forbidden` for regular customers.
   - `errorHandler` converts Mongoose `CastError` (invalid ID -> `404`), duplicate key error `11000` (`400`), and `ValidationError` (`400`) into consistent `{ success: false, message }` JSON.
3. **Controllers (`backend/controllers/`):** Execute actual business logic: validating inputs, checking stock, computing COD totals, and querying models.
4. **Models (`backend/models/`):** Enforce field rules, types, allowed enums, and automatic `pre('save')` hooks before writing to MongoDB.

### Authentication, JWT, Password Hashing & Admin Security
- **Password Hashing (`User.js`):** Before saving a user, `userSchema.pre('save')` checks `if (!this.isModified('password')) return;` (so saving a cart update does not re-hash an already hashed password!), generates a salt (`bcrypt.genSalt(10)`), and stores `bcrypt.hash(this.password, salt)`. The schema sets `select: false` on `password` so normal queries never leak password hashes.
- **JWT Usage (`authController.js`):** On sign-up or valid login (`user.matchPassword(password)`), `generateToken(user)` calls `jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })` and returns `{ user, token }` via `sendAuthResponse()`. Notice `registerUser` hardcodes `role: 'customer'` so visitors cannot promote themselves to admin.
- **Admin Protection:** Admin APIs (`POST/PUT/DELETE /api/products/:id`, `GET /api/orders`, `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/payment-status`, `GET /api/admin/stats`) stack both `protect` and `adminOnly` so direct Postman/curl attacks by non-admins are rejected with HTTP `401` or `403`.

### Product, Cart & Order Operations in Practice
- **Products (`productController.js`):** Builds dynamic MongoDB filter queries for search (`$or` regex across 5 fields), category, `price` (`$gte`/`$lte`), `ecoScore`, `featured`, and `stock > 0`. `getCategories()` counts products per category in plain JavaScript across `PRODUCT_CATEGORIES`. `updateProduct()` uses `product.save()` instead of `findByIdAndUpdate` so the Eco Score hook recalculates automatically.
- **Cart (`cartController.js`):** `formatCartResponse()` populates `cart.product`, drops deleted product refs if null, and computes `lineTotal`, `subtotal`, and `itemCount`. `addToCart()` and `updateCartItem()` check `product.stock` in MongoDB before saving `user.cart`.
- **Orders (`orderController.js`):** `createOrder()` enforces `paymentMethod === 'COD'`, validates address fields, loads each `Product` from MongoDB to verify stock and read live prices, applies `subtotal >= 999 ? 0 : 49` shipping, saves item snapshots, creates an `ECO-YYYY-XXXXXX` order, deducts stock atomically with `$inc: { stock: -item.quantity }`, and clears `user.cart`. `getAdminStats()` runs `Promise.all()` to fetch counts, low-stock items (`stock <= 10`), recent orders, and computes status breakdown + total order value with a simple `for` loop.

---

## 7. Database Explanation

EcoBasket stores data in **MongoDB Atlas** using **3 collections** defined by Mongoose models in `backend/models/`. All three enable `{ timestamps: true }` (`createdAt`, `updatedAt`).

### Collection 1: `users` (`backend/models/User.js`)

| Field | Type & Rules | Purpose |
|---|---|---|
| `name` | `String`, required, trimmed (2–80 chars) | Customer or admin full name |
| `email` | `String`, required, `unique: true`, lowercase | Login identifier (unique index blocks duplicates) |
| `password` | `String`, required, `minlength: 6`, `select: false` | Bcrypt-hashed password (never returned by default) |
| `role` | `String`, enum `['customer', 'admin']`, default `'customer'` | Controls customer vs. admin authorization |
| `cart` | `[cartItemSchema]` (`{ product: ObjectId -> Product, quantity }`) | Persistent shopping cart saved for logged-in users |

### Collection 2: `products` (`backend/models/Product.js`)

| Field | Type & Rules | Purpose |
|---|---|---|
| `name`, `description` | `String`, required, trimmed | Product title & full description |
| `price` | `Number`, required, `min: 0` | Unit selling price in INR (`₹`) |
| `category` | `String`, required, enum of 8 `PRODUCT_CATEGORIES` | Matches Shop filters and Homepage category grid |
| `image` | `String`, required | Local `/images/*.jpg` path or image URL |
| `stock` | `Number`, required, `min: 0`, default `0` | Available inventory verified on cart/checkout |
| `rating`, `numReviews` | `Number` | Customer rating metadata |
| `featured`, `ecoBadge` | `Boolean`, `String` | Controls Homepage featured grid & card badge |
| `material`, `reusability`, `packagingType` | `String`, required | Sustainability details shown on ProductDetailsPage |
| `sustainabilityCharacteristics` | `[String]` | Bullet tags describing eco benefits |
| `materialScore` (`0–30`), `reusabilityScore` (`0–30`), `packagingScore` (`0–20`), `lifecycleScore` (`0–20`) | `Number` | Four rubric pillar inputs |
| `ecoScore` (`0–100`) | `Number`, auto-computed | Summed & clamped automatically in `pre('save')` |

### Collection 3: `orders` (`backend/models/Order.js`)

| Field | Type & Rules | Purpose |
|---|---|---|
| `orderId` | `String`, required, `unique: true` | Readable reference such as `ECO-2026-A3F9B2` |
| `user` | `ObjectId` ref `'User'`, required | Links order back to the customer who placed it |
| `items` | `[orderItemSchema]` (`product`, `name`, `image`, `price`, `quantity`) | Snapshot at checkout so later product edits never change old bills |
| `shippingAddress` | Object (`fullName`, `phone`, `addressLine`, `city`, `state`, `postalCode`, `country`, etc.) | Delivery address snapshot |
| `paymentMethod`, `paymentStatus` | Enums `['COD']`, `['Pending', 'Paid']` | Enforces Cash on Delivery and tracks cash collection |
| `subtotal`, `shippingCost`, `totalAmount` | `Number`, `min: 0` | Server-computed INR order totals |
| `status` | Enum `['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered']` | Fulfillment stage displayed in 5-step tracker |
| `statusHistory` | Array of `{ status, updatedAt, note }` | Audit trail of fulfillment and payment updates |

### How Collections Relate & Update
- **Relationships:** `User.cart[].product` references `Product._id` (resolved dynamically using `.populate('cart.product')`). `Order.user` references `User._id`, and `Order.items[].product` references `Product._id` while keeping a copy of `name`, `image`, and `price` so past receipts remain accurate even if an admin edits or deletes a product later.
- **CRUD Operations:** Creating records (`User.create`, `Product.create`, `Order.create`), Reading (`Product.find`, `Order.findById`), Updating (`product.save()`, `Product.findByIdAndUpdate` with `$inc`), and Deleting (`Product.findByIdAndDelete`).

---

## 8. The Six Main Modules Explained Step by Step

### Module 1: Registration and Login
- **What the user does:** Opens `/register` to create an account or `/login` to sign in (or clicks `Customer Demo` / `Admin Demo`).
- **Frontend:** `RegisterPage.jsx` / `LoginPage.jsx` -> `AuthContext.jsx` (`register()`, `login()`).
- **API & Route:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile` -> `backend/routes/authRoutes.js`.
- **Controller & Model:** `registerUser`, `loginUser`, `getUserProfile` in `authController.js` -> `User.js`.
- **Step-by-step flow:** Frontend validates inputs and sends credentials via Axios -> Backend checks duplicate email (`registerUser`) or verifies hashed password with `matchPassword()` (`loginUser`) -> `sendAuthResponse` signs JWT (`id`, `role`) -> Frontend saves JWT in `localStorage` and updates `AuthContext` -> `LoginPage` sends admins to `/admin` and customers to `/` or their target route.

### Module 2: Product Browsing and Product Details
- **What the user does:** Views categories and featured items on `/`, filters/searches/sorts on `/shop`, and inspects specs + Eco Score on `/products/:id`.
- **Frontend:** `HomePage.jsx`, `ShopPage.jsx`, `ProductDetailsPage.jsx`, `ProductCard.jsx`.
- **API & Route:** `GET /api/products`, `GET /api/products/categories`, `GET /api/products/:id`, `GET /api/products/eco-rubric` -> `productRoutes.js`.
- **Controller & Model:** `getProducts`, `getCategories`, `getProductById`, `getEcoRubric` in `productController.js` -> `Product.js` & `ecoScore.js`.
- **Step-by-step flow:** `ShopPage` syncs search/category with the URL, debounces typing by 200 ms, and queries `GET /api/products` -> `getProducts()` builds a MongoDB `filter` and `.sort()` query -> `ProductDetailsPage` fetches one product plus up to 4 related items in the same category and renders progress bars for the 4 Eco Score pillars (`30 + 30 + 20 + 20 = 100`).

### Module 3: Shopping Cart
- **What the user does:** Clicks `Add to Cart` on any product, adjusts quantities (`+`/`-`), removes items, or clears the cart on `/cart`.
- **Frontend:** `CartContext.jsx`, `ProductCard.jsx`, `ProductDetailsPage.jsx`, `CartPage.jsx`, `Navbar.jsx` (badge count).
- **API & Route:** `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:productId`, `DELETE /api/cart/:productId`, `DELETE /api/cart` -> `cartRoutes.js` (all protected by `protect`).
- **Controller & Model:** `getCart`, `addToCart`, `updateCartItem`, `removeFromCart`, `clearCart` in `cartController.js` -> `User.js` & `Product.js`.
- **Step-by-step flow:** When **logged out**, `CartContext` validates against `product.stock`, saves items in `localStorage` (`ecobasket_guest_cart`), and computes totals locally. When **logged in**, requests hit `cartController.js`, which checks MongoDB stock, saves `user.cart`, and returns `{ items, subtotal, itemCount }`. When a guest signs in, `CartContext.loadCart()` loops through `ecobasket_guest_cart`, pushes each item to `POST /api/cart`, deletes the guest key, and loads the merged database cart.

### Module 4: Cash on Delivery (COD) Checkout
- **What the user does:** Clicks `Proceed to Checkout` from `/cart`, fills in delivery address fields, confirms COD payment, and clicks `Place Order`.
- **Frontend:** `CheckoutPage.jsx` (wrapped in `<ProtectedRoute>`).
- **API & Route:** `POST /api/orders` -> `orderRoutes.js` (`protect`).
- **Controller & Model:** `createOrder` in `orderController.js` -> `Order.js`, `Product.js`, `User.js`.
- **Step-by-step flow:** `CheckoutPage` runs `validateForm()` and sends `{ shippingAddress, paymentMethod: 'COD' }` -> Backend rejects non-COD methods, reads cart items, verifies live stock & prices in MongoDB, calculates `shippingCost` (`0` if `subtotal >= 999`, else `49`), creates the `Order` with `status: 'Placed'` and `paymentStatus: 'Pending'`, subtracts stock (`$inc`), clears `user.cart`, and returns HTTP `201`. Frontend calls `refreshCart()` and redirects to `/orders/:id?confirmed=true`.

### Module 5: Order History and Order Status
- **What the user does:** Opens `Track Order` (`/orders`) to view past purchases and clicks `Track Details` (`/orders/:id`) to inspect delivery progress.
- **Frontend:** `OrdersPage.jsx`, `OrderDetailPage.jsx` (wrapped in `<ProtectedRoute>`).
- **API & Route:** `GET /api/orders/my-orders`, `GET /api/orders/:id` -> `orderRoutes.js` (`protect`).
- **Controller & Model:** `getMyOrders`, `getOrderById` in `orderController.js` -> `Order.js`.
- **Step-by-step flow:** `getMyOrders` returns orders matching `req.user._id` sorted newest first. `getOrderById` finds by Mongo `_id` or readable `orderId`, verifies `req.user` owns the order or is `'admin'` (`403` otherwise), and `OrderDetailPage` highlights all completed steps up to `order.status` alongside the delivery address, totals, item snapshots, and chronological `statusHistory`.

### Module 6: Basic Admin Management
- **What the user does:** Signs in as Admin, views metrics on `/admin`, creates/edits/deletes products, adjusts stock, and updates order fulfillment & COD payment status.
- **Frontend:** `AdminDashboardPage.jsx` + `AdminOverviewTab.jsx`, `AdminProductsTab.jsx`, `AdminOrdersTab.jsx` (wrapped in `<ProtectedRoute adminOnly>`).
- **API & Route:** `GET /api/admin/stats` (`adminRoutes.js`), `POST/PUT/DELETE /api/products/:id` (`productRoutes.js`), `GET /api/orders`, `PATCH /api/orders/:id/status`, `PATCH /api/orders/:id/payment-status` (`orderRoutes.js`) — all protected by `protect` + `adminOnly`.
- **Controller & Model:** `getAdminStats`, `getAllOrders`, `updateOrderStatus`, `updateOrderPaymentStatus` (`orderController.js`), `createProduct`, `updateProduct`, `deleteProduct` (`productController.js`) -> `Product.js`, `Order.js`, `User.js`.
- **Step-by-step flow:** Dashboard loads metrics, all products, and orders via `Promise.all()`. Creating or editing calls `Product.create()` or `product.save()` so `ecoScore` recalculates on the server. Order fulfillment updates push a timestamped note to `statusHistory` without assuming COD cash was collected; marking cash collected runs separately via `PATCH /api/orders/:id/payment-status`.

---

## 9. Important Code Explanations (Line-by-Line)

### 1. React Component & `useState` (`frontend/src/components/ProductCard.jsx`)
A **component** is a reusable UI block, and **`useState`** stores changeable component state (triggering a UI re-render when updated).

```jsx
const [adding, setAdding] = useState(false);

const handleAdd = async () => {
  setAdding(true);
  try {
    await addToCart(product, 1);
    showToast('success', `${product.name} added to cart.`);
  } catch (err) {
    const msg = err.response?.data?.message || err.message || 'Could not add item.';
    showToast('error', msg);
  } finally {
    setAdding(false);
  }
};
```
- `const [adding, setAdding] = useState(false);` — Remembers whether an Add-to-Cart request is currently running so the button stays disabled against double-clicks.
- `await addToCart(product, 1);` — Calls `CartContext` to add 1 unit (to `localStorage` for guests or MongoDB for logged-in users).
- `showToast('success', ...)` / `catch` — Displays a green success alert, or reads the backend JSON error message (`err.response?.data?.message`) if stock ran out.
- `finally { setAdding(false); }` — Always re-enables the button once the request finishes.

### 2. `useEffect` & Debounced Fetch (`frontend/src/pages/ShopPage.jsx`)
**`useEffect`** runs side effects (such as API fetches or timers) after React renders, and returns a cleanup function.

```jsx
useEffect(() => {
  const timer = setTimeout(() => {
    fetchProducts();
  }, 200);
  return () => clearTimeout(timer);
}, [fetchProducts]);
```
- `setTimeout(..., 200)` — Waits 200 milliseconds after the user finishes typing before querying the backend (**debouncing**).
- `return () => clearTimeout(timer);` — If the user types another letter before 200 ms finishes, React cancels the previous timer so only the final keyword triggers an HTTP request.

### 3. Context API Guest-to-DB Cart Merge (`frontend/src/context/CartContext.jsx`)
**Context API** creates a shared global state container accessible anywhere via custom hooks (`useCart()`) without passing props through intermediate components.

```jsx
const guestItems = readGuestCart();
if (guestItems.length > 0) {
  for (const gItem of guestItems) {
    try {
      await cartAPI.add(gItem.product._id, gItem.quantity);
    } catch {
      // Ignore out-of-stock or unavailable items during merge
    }
  }
  localStorage.removeItem(GUEST_CART_KEY);
}
const res = await cartAPI.get();
setCart(res.data.data);
```
- Runs inside `loadCart()` right after `isAuthenticated` becomes `true` (when a visitor logs in or signs up).
- Reads items saved in browser `localStorage`, sends each one to `POST /api/cart`, clears the temporary guest storage key so items do not duplicate later, and fetches the combined database cart from `GET /api/cart`.

### 4. Axios Client & JWT Interceptor (`frontend/src/services/api.js`)
An **Axios interceptor** runs automatically on every request before it leaves the browser.

```js
const API_BASE_URL = rawApiUrl || 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecobasket_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
```
- `API_BASE_URL` uses Vercel's `VITE_API_URL` in production, or falls back to `http://localhost:5000/api` locally.
- Every call (`cartAPI.get()`, `orderAPI.create()`, etc.) automatically gets `Authorization: Bearer <token>` if the user is signed in.

### 5. Express Route Chaining & Middleware (`backend/routes/orderRoutes.js` & `authMiddleware.js`)
**Middleware** is a checkpoint function executed before a controller (`req`, `res`, `next`).

```js
router.use(protect);
router.post('/', createOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);
```
- `router.use(protect)` protects every route in `orderRoutes.js` so unauthenticated callers are stopped with `401`.
- `router.patch('/:id/status', adminOnly, updateOrderStatus)` adds a second guard (`adminOnly`) that verifies `req.user.role === 'admin'`, stopping regular customers with `403`.

```js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findById(decoded.id).select('-password');
req.user = user;
next();
```
- Inside `protect`, `jwt.verify()` checks that the token was signed with our server's `JWT_SECRET` and has not expired.
- `.select('-password')` loads the user cleanly without the password hash and attaches it to `req.user` before calling `next()`.

### 6. Password Hashing Hook & Login Check (`User.js` & `authController.js`)
**Hashing** converts a password into an irreversible scrambled string so plain passwords are never stored in MongoDB.

```js
// backend/models/User.js
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```
- Runs automatically before saving a user; `isModified('password')` skips re-hashing when other fields (like `user.cart`) change.

```js
// backend/controllers/authController.js
const user = await User.findOne({ email: normalizedEmail }).select('+password');
if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
const isPasswordMatch = await user.matchPassword(password);
if (!isPasswordMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
return sendAuthResponse(res, 200, 'Logged in successfully.', user);
```
- `.select('+password')` temporarily includes the hidden hash for comparison; returning the same `"Invalid email or password."` error for wrong email or wrong password prevents attackers from guessing registered emails.

### 7. Mongoose Schema & Eco Score Hook (`backend/models/Product.js`)
A **Mongoose hook (`pre('save')`)** runs automatically right before a document is saved to MongoDB.

```js
productSchema.pre('save', function computeEcoScore() {
  const scores = calculateEcoScore({
    materialScore: this.materialScore,
    reusabilityScore: this.reusabilityScore,
    packagingScore: this.packagingScore,
    lifecycleScore: this.lifecycleScore,
  });
  this.materialScore = scores.materialScore;
  this.reusabilityScore = scores.reusabilityScore;
  this.packagingScore = scores.packagingScore;
  this.lifecycleScore = scores.lifecycleScore;
  this.ecoScore = scores.ecoScore;
});
```
- Calls `calculateEcoScore()` (`backend/utils/ecoScore.js`) so each pillar is clamped (`30, 30, 20, 20`) and `ecoScore` (`0–100`) is always accurate when creating or updating a product.

### 8. Server-Side COD Order Totals & Stock Deduction (`backend/controllers/orderController.js`)

```js
subtotal = Number(subtotal.toFixed(2));
const shippingCost = subtotal >= 999 ? 0 : 49;
const totalAmount = Number((subtotal + shippingCost).toFixed(2));

const order = await Order.create({ ... });

for (const item of orderItems) {
  await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
}
user.cart = [];
await user.save();
```
- Shipping (`₹0` at `₹999+`, else `₹49`) and `totalAmount` are calculated strictly from MongoDB product prices on the backend—never trusting browser totals.
- After saving the order, MongoDB's `$inc` operator subtracts purchased quantities atomically (`stock: -item.quantity`), and `user.cart` is emptied.

---

## 10. Deployment Explanation

EcoBasket is hosted across three cloud services working together:

| Service | Platform | Responsibility | Key Configuration |
|---|---|---|---|
| **Frontend** | **Vercel** (`ecobaskets.vercel.app`) | Serves compiled static React SPA (`vite build` -> `dist/`) | `VITE_API_URL` points to Render backend `/api`; `frontend/vercel.json` rewrites all paths (`/(.*)`) to `/index.html` so page refreshes on `/shop` or `/orders/:id` never give a 404 |
| **Backend** | **Render** (`ecobasket-backend.onrender.com`) | Runs active Node.js/Express REST API (`npm start`) | `trust proxy` enabled; `CLIENT_URL` controls allowed CORS origins; `JWT_SECRET` and `MONGO_URI` stay hidden on server; `/api/health` checks uptime & DB state |
| **Database** | **MongoDB Atlas** | Managed cloud MongoDB cluster | Permanently stores `users`, `products`, and `orders` collections so data persists across Render restarts |

### How They Communicate in Production
1. A visitor opens `https://ecobaskets.vercel.app/`. Vercel sends the compiled HTML, CSS, and JavaScript bundle (with `VITE_API_URL` already baked in during Vercel's build step).
2. React's Axios client (`frontend/src/services/api.js`) sends HTTPS requests directly from the user's browser to `https://ecobasket-backend.onrender.com/api/...`.
3. Render checks the `Origin` header against `CLIENT_URL` (CORS), runs routes/middleware/controllers, queries **MongoDB Atlas** over `MONGO_URI`, and sends clean JSON back to React.

---

## 11. Viva Questions and Answers (40 Key Questions)

### A. Project Introduction & MERN Stack
**Q1. What is EcoBasket in one clear sentence?**  
EcoBasket is a MERN-stack sustainable e-commerce web application (*"Shop Eco-Friendly. Live Sustainably."*) where shoppers browse eco-friendly products with transparent 100-point Eco Scores, manage a hybrid cart, and place Cash on Delivery orders.

**Q2. What real-world problem does EcoBasket solve?**  
Regular shopping sites often make vague "green" claims without transparent criteria and lose guest carts before login. EcoBasket solves this with a 4-pillar Eco Score breakdown on every item and a hybrid guest-to-MongoDB shopping cart.

**Q3. Who are the three types of users in EcoBasket?**  
**Guest visitors** (browse, filter, and use a browser `localStorage` cart), **Registered Customers** (keep persistent MongoDB carts, place COD orders, track deliveries), and **Admins** (manage products, stock, orders, and COD cash collection in `/admin`).

**Q4. Why did you choose the MERN stack?**  
MERN lets us write the entire project—React UI, Node/Express API, and MongoDB JSON-like documents—in JavaScript, making data flow clean and much easier to maintain.

**Q5. What is the difference between a Library and a Framework in EcoBasket?**  
React and Axios are libraries that our code calls directly whenever needed, whereas Express.js is a framework that manages incoming HTTP requests and calls our registered routes and middleware.

### B. React & Frontend
**Q6. How does your React frontend start when a visitor opens the app?**  
`frontend/index.html` loads `src/main.jsx`, which mounts `<App />` inside `<div id="root">`. `App.jsx` sets up `BrowserRouter`, three Context Providers (`ToastProvider`, `AuthProvider`, `CartProvider`), `<Navbar />`, 14 routes, and `<Footer />`.

**Q7. What is the difference between a Page and a Component?**  
A **Page** (like `ShopPage.jsx` or `CartPage.jsx`) represents a full screen mapped to a URL route, while a **Component** (like `ProductCard.jsx` or `Navbar.jsx`) is a reusable UI piece shared across multiple pages.

**Q8. Explain `useState` and `useEffect` with EcoBasket examples.**  
`useState` holds dynamic component memory—such as `adding` in `ProductCard.jsx` or `search` in `ShopPage.jsx`. `useEffect` runs side effects after rendering—such as verifying the saved JWT on startup in `AuthContext.jsx` or debouncing product search in `ShopPage.jsx`.

**Q9. What is Props vs. State?**  
**Props** are read-only inputs passed from parent to child, like `<ProductCard product={product} />`. **State** (`useState`) is local changeable memory owned inside the component itself, like `quantity` in `ProductDetailsPage.jsx`.

**Q10. Why did we use Context API, and why is `<CartProvider>` inside `<AuthProvider>`?**  
Context API shares global login, cart, and toast state across all pages without prop drilling. `<CartProvider>` is nested inside `<AuthProvider>` because `CartContext` reads `isAuthenticated` to switch between `localStorage` and MongoDB.

**Q11. Why did we use Vite instead of Create React App?**  
Vite starts the local dev server almost instantaneously with fast Hot Module Replacement and compiles a clean static production bundle (`frontend/dist/`) for Vercel.

**Q12. How does `ShopPage.jsx` keep search filters fast and shareable?**  
It syncs `category` and `search` with URL query parameters via `useSearchParams` (e.g., `/shop?category=Indoor+Plants`) and uses a 200 ms `setTimeout` debounce so rapid typing does not flood the server.

**Q13. What does `SafeImage.jsx` do?**  
It renders product images with an `onError` handler that automatically replaces missing or broken image URLs with `/images/cotton-tote.jpg`.

**Q14. Why did we split `AdminDashboardPage` into `AdminOverviewTab`, `AdminProductsTab`, and `AdminOrdersTab`?**  
Breaking the 842-line page into three focused tab components keeps `AdminDashboardPage.jsx` short and readable while giving each admin section a clear single responsibility.

### C. Node.js, Express & REST APIs
**Q15. What is Node.js, and what is Express.js?**  
Node.js is the JavaScript runtime that executes our backend code outside a browser. Express.js runs on Node.js to organize REST routes, JSON body parsing, CORS, and middleware pipelines.

**Q16. How does Axios communicate with Express in EcoBasket?**  
All frontend API calls go through one Axios instance in `frontend/src/services/api.js` using `VITE_API_URL`, and its request interceptor attaches `Authorization: Bearer <token>` on every request.

**Q17. Explain Routes, Middleware, and Controllers in EcoBasket.**  
**Routes** map URLs to handlers (`cartRoutes.js`), **Middleware** verifies permissions or handles errors (`protect`, `adminOnly`, `errorHandler`), and **Controllers** run database queries and business rules (`cartController.js`).

**Q18. Why must `/categories` and `/eco-rubric` come BEFORE `/:id` in `productRoutes.js`?**  
Express matches routes top-to-bottom. If `/:id` came first, Express would treat `"categories"` as a MongoDB product `_id`, triggering a `CastError`.

**Q19. How does `errorMiddleware.js` handle backend errors?**  
`notFound` catches unmatched URLs with `404`, and `errorHandler` formats invalid MongoDB IDs (`404`), duplicate keys (`400`), and schema validation errors (`400`) into clean JSON while hiding stack traces in production.

**Q20. What does `GET /api/health` return, and why is it useful?**  
It returns HTTP `200` with `{ success: true, database: "connected" | "disconnected" }`, letting us and hosting monitors verify that both Express and MongoDB Atlas are healthy.

### D. MongoDB & Mongoose
**Q21. Why did you use MongoDB instead of a SQL database like MySQL?**  
MongoDB stores flexible JSON-like documents that match JavaScript objects directly, making it clean to store embedded user carts, product sustainability tag arrays, and order item snapshots without complex SQL joins.

**Q22. What is Mongoose, and why do we need it?**  
MongoDB itself is schemaless; Mongoose is an ODM library we use in `backend/models/` to enforce required fields, minimum values (`price >= 0`), allowed category enums, `ObjectId` references, and `pre('save')` hooks.

**Q23. Name the three collections in EcoBasket's database.**  
**`users`** (accounts & persistent carts), **`products`** (catalogue items, stock, and Eco Scores), and **`orders`** (COD checkout receipts and status history).

**Q24. Why does `Order.js` copy product `name`, `price`, and `image` inside `Order.items`?**  
Because an order must keep a permanent snapshot of what the customer paid at checkout time—even if an admin later edits a product's price or deletes the item.

**Q25. Why does `updateProduct` use `product.save()` instead of `findByIdAndUpdate()`?**  
Because `findByIdAndUpdate()` skips Mongoose `pre('save')` hooks. Calling `product.save()` triggers `computeEcoScore()` in `Product.js` so `ecoScore` recalculates automatically.

### E. Authentication & Security
**Q26. What is the difference between Authentication and Authorization?**  
**Authentication** checks *who you are* (`loginUser` and `protect` JWT verification). **Authorization** checks *what you can do* (`adminOnly` restricting `/api/admin/*` and `getOrderById` ensuring customers only view their own orders).

**Q27. How does JWT authentication work in EcoBasket?**  
Upon registration or login, `authController.js` signs a JWT containing `{ id, role }` using `JWT_SECRET`. The frontend stores it in `localStorage` and sends it in `Authorization: Bearer <token>`, which `protect` verifies on protected routes.

**Q28. How are passwords stored safely using `bcryptjs`?**  
In `User.js`, `pre('save')` generates a salt (`genSalt(10)`) and hashes passwords with `bcrypt.hash()` whenever `password` is new or modified; `select: false` hides the hash from normal queries.

**Q29. Why does `User.js` check `this.isModified('password')` before hashing?**  
Because `user.save()` also runs when updating `user.cart`. Skipping hashing when the password did not change prevents double-hashing an already encrypted password.

**Q30. How do you stop someone from registering themselves as an Admin?**  
Two safeguards: `registerUser()` always hardcodes `role: 'customer'`, and every admin endpoint enforces both `protect` and `adminOnly` on the backend rather than relying only on React UI hiding.

### F. Core Features & Business Logic
**Q31. How does the shopping cart work for guests vs. signed-in customers?**  
Guests store items in `localStorage` (`ecobasket_guest_cart`), while logged-in customers store items in `User.cart` in MongoDB. On login, `CartContext` pushes guest items to `POST /api/cart` and clears the local guest cart.

**Q32. How is the Eco Score calculated, and is it a legal certification?**  
`calculateEcoScore()` clamps and sums 4 pillars: Material (`0–30`), Reusability (`0–30`), Packaging (`0–20`), and Lifecycle (`0–20`) to give `0–100`. It is a transparent project-defined educational rubric, not an official external certification.

**Q33. Why are order totals and shipping calculated on the backend instead of trusting React?**  
Browser values can be tampered with in DevTools. `createOrder()` reads authoritative prices and stock from MongoDB and computes `subtotal >= 999 ? 0 : 49` shipping on the server.

**Q34. What happens step-by-step when a customer clicks "Place Order"?**  
`CheckoutPage` validates the address and calls `POST /api/orders`. On the server, `createOrder` verifies COD and stock, builds item snapshots, saves the `ECO-YYYY-XXXXXX` order, reduces product stock with `$inc`, clears `user.cart`, and redirects to `/orders/:id`.

**Q35. Why does updating an order to `Delivered` NOT automatically mark payment as `Paid`?**  
Because EcoBasket uses Cash on Delivery: delivery progress (`PATCH /api/orders/:id/status`) and cash collection (`PATCH /api/orders/:id/payment-status`) are tracked separately by the Admin.

**Q36. What metrics does `GET /api/admin/stats` return?**  
It runs `Promise.all` to return `totalProducts`, `totalUsers`, `totalOrders`, `totalRevenue` (sum of order amounts), `statusCounts` across all 5 statuses, up to 8 `lowStockProducts` (`stock <= 10`), and the 5 `recentOrders`.

### G. Deployment & Testing
**Q37. How do Vercel, Render, and MongoDB Atlas work together?**  
Vercel hosts the static React frontend, Render hosts the live Node.js/Express API server, and MongoDB Atlas stores the cloud database so user accounts, products, and orders persist across restarts.

**Q38. What happens if `VITE_API_URL` is missing during a Vercel build?**  
`services/api.js` falls back to `http://localhost:5000/api`, which causes live users' browsers to fail loading products or logging in because requests point to their own machine instead of Render.

**Q39. Why does `frontend/vercel.json` rewrite all routes to `/index.html`?**  
Because React is a Single Page Application (`index.html`). Without the rewrite rule, refreshing a sub-route like `/shop` directly on Vercel would return a static `404` error.

**Q40. What automated checks exist in the repository?**  
Running `npm test` in `backend/` runs 4 `node --test` tests (`deployment.test.js` checks `/api/health`, CORS origins, and 404 JSON; `seed.test.js` verifies non-destructive seeding). In `frontend/`, `npm run build` checks bundling and `npm run lint` (`oxlint`) verifies code quality.

---

## 12. Quick Revision Section

### 1. One-Minute Spoken Project Explanation (Practice This!)
> *"Good morning Sir/Ma'am. My project is **EcoBasket – Sustainable E-Commerce Platform**, built with the **MERN stack**: MongoDB Atlas, Express.js, React.js, and Node.js. It solves two everyday problems in online shopping: unclear 'green' marketing claims and losing guest carts before sign-in. Every product in EcoBasket is scored from 0 to 100 using a transparent 4-pillar Eco Score rubric—covering Material, Reusability, Packaging, and Lifecycle—displayed on every product page. On the frontend, built with React and Vite, we use Context API for authentication, a hybrid guest-to-MongoDB shopping cart, and toast notifications, communicating through Axios in `services/api.js`. On the backend, Express routes pass requests through JWT and admin security middleware into controllers that validate stock, deduct inventory, and calculate Cash on Delivery totals on the server before storing data in three MongoDB collections: Users, Products, and Orders. The app is deployed with Vercel for the frontend, Render for the backend, and MongoDB Atlas for the database. Thank you!"*

### 2. Important Technologies & Uses
- **React + Vite + React Router:** Single-page storefront UI, 14 routes, fast bundling.
- **Axios + Context API:** Central HTTP calls with Bearer JWT attachment + shared `Auth`, `Cart`, and `Toast` state.
- **Node.js + Express + CORS:** REST API routing, security middleware, and JSON error handling.
- **MongoDB Atlas + Mongoose:** Cloud NoSQL storage (`users`, `products`, `orders`) with schemas and `pre('save')` hooks.
- **JWT + bcryptjs:** Stateless login authentication tokens and salted password hashing.

### 3. Important Files to Remember
- **Frontend:** `src/App.jsx`, `src/services/api.js`, `src/context/AuthContext.jsx`, `src/context/CartContext.jsx`, `src/components/ProductCard.jsx`, `src/pages/ShopPage.jsx`, `src/pages/CheckoutPage.jsx`, `src/pages/AdminDashboardPage.jsx` (+ `components/admin/*`).
- **Backend:** `server.js`, `config/db.js`, `middleware/authMiddleware.js`, `models/User.js`, `Product.js`, `Order.js`, `controllers/authController.js`, `productController.js`, `cartController.js`, `orderController.js`, `utils/ecoScore.js`.

### 4. Six Main Module Workflows (1-Line Summaries)
1. **Auth:** `/login` or `/register` -> `authAPI` -> `authController` (`bcrypt` + `JWT`) -> `AuthContext` & `localStorage`.
2. **Browsing:** `HomePage` / `ShopPage` (200 ms debounce) -> `GET /api/products` -> `productController` -> `Product` -> `ProductDetailsPage` (4-pillar Eco Score).
3. **Cart:** Guest `localStorage` <-> Login merge -> `/api/cart` (`protect`) -> `cartController` (stock check) -> `User.cart`.
4. **COD Checkout:** `CheckoutPage` -> `POST /api/orders` (`protect`) -> `createOrder` (server totals & `₹49`/free shipping) -> `Order.create()` + `$inc` stock + clear `User.cart`.
5. **Orders:** `OrdersPage` / `OrderDetailPage` -> `GET /api/orders/my-orders` & `/:id` (owner/admin guard) -> 5-step tracker & history.
6. **Admin:** `/admin` (`adminOnly`) -> 3 tabs (`Overview`, `Products`, `Orders`) -> Product CRUD + `PATCH` fulfillment/payment status.

### 5. 15 Most Important Viva Questions (Rapid-Fire Sheet)
1. **What is MERN?** MongoDB, Express.js, React.js, and Node.js—full-stack JavaScript/JSON development.
2. **Why `bcryptjs`?** Hashes passwords with salt (`genSalt(10)`) in pure JS so plain passwords are never stored.
3. **Why `this.isModified('password')` in `User.js`?** Prevents re-hashing an encrypted password whenever `user.save()` updates `user.cart`.
4. **Authentication vs. Authorization?** `protect` verifies login identity (AuthN); `adminOnly` & owner checks control permissions (AuthZ).
5. **How does the guest cart merge on login?** `CartContext.loadCart()` loops through `ecobasket_guest_cart`, posts items to `/api/cart`, and clears `localStorage`.
6. **Why `ContextProvider` order in `App.jsx`?** `CartProvider` sits inside `AuthProvider` to read `isAuthenticated`; `ToastProvider` wraps both.
7. **Why compute totals on the backend in `createOrder()`?** Stops browser DevTools price tampering by reading authoritative prices from MongoDB.
8. **Why store snapshots inside `Order.items`?** Preserves exact checkout prices/names even if an admin edits or deletes a product later.
9. **How is the Eco Score calculated?** `Material (30) + Reusability (30) + Packaging (20) + Lifecycle (20) = 100` in `Product` `pre('save')`.
10. **Is Eco Score an official certificate?** No, it is a transparent project-defined educational rubric.
11. **Why use `product.save()` in `updateProduct()`?** `findByIdAndUpdate` skips Mongoose `pre('save')` hooks, whereas `save()` recalculates `ecoScore`.
12. **Why must `/categories` come before `/:id` in Express?** Otherwise Express treats `"categories"` as a product `_id`, causing a `CastError`.
13. **Why separate `/status` and `/payment-status` in orders?** On COD orders, delivering a parcel and collecting cash happen independently.
14. **Why `vercel.json` rewrite rule?** Serves `index.html` for all SPA routes so refreshing `/shop` or `/orders/:id` works cleanly.
15. **What does `VITE_API_URL` do?** Tells Axios which live Render backend URL to call instead of falling back to `localhost:5000`.
