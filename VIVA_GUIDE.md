# EcoBasket – Complete Viva Preparation Guide

This guide explains the EcoBasket codebase in simple, clear terms so you can confidently understand and explain every part of the project during your BE Information Science viva. Everything described here matches the actual files and behavior in this repository.

---

## 1. Overall Project Architecture

EcoBasket is a full-stack sustainable e-commerce web application built using the **MERN stack** (**M**ongoDB, **E**xpress.js, **R**eact, **N**ode.js).

It follows a **Client–Server (3-tier) architecture**:

```text
+-----------------------------------+
|      Frontend (React + Vite)      |
|  Pages, Components, Contexts, UI  |
+-----------------+-----------------+
                  |
                  | HTTP / JSON (Axios + JWT Header)
                  v
+-----------------------------------+
|   Backend REST API (Node/Express) |
|  Routes -> Middleware -> Logic    |
+-----------------+-----------------+
                  |
                  | Mongoose ODM Queries
                  v
+-----------------------------------+
|     Database (MongoDB Atlas)      |
|  Users, Products, Orders, Subs    |
+-----------------------------------+
```

1. **Presentation Layer (Frontend)**: React renders the UI in the browser, manages client-side state (auth, cart, comparison, toasts), and sends API requests using Axios.
2. **Application Layer (Backend)**: Node.js and Express receive HTTP requests, verify authentication/roles through middleware, run business logic inside controllers, and return structured JSON responses.
3. **Data Layer (Database)**: MongoDB stores persistent records (`User`, `Product`, `Order`, `Subscriber`), and Mongoose enforces schemas, validation, and hooks.

---

## 2. Technology Stack & Why Each Technology Is Used

### Frontend (`frontend/package.json`)
| Technology | Version / Role | Why It Is Used |
|---|---|---|
| **React (`react`, `react-dom`)** | UI library | Builds reusable UI components (`Navbar`, `ProductCard`) and updates the screen efficiently when state changes. |
| **Vite (`vite`, `@vitejs/plugin-react`)** | Build tool & dev server | Provides fast local development hot-reload and bundles production files into `frontend/dist/`. |
| **React Router (`react-router-dom`)** | Client-side routing | Maps URLs (`/`, `/shop`, `/products/:id`, `/cart`, `/checkout`, `/orders`, `/admin`) without full page reloads. |
| **Axios (`axios`)** | HTTP client | Simplifies GET/POST/PUT/PATCH/DELETE calls to the backend and uses a request interceptor to attach JWT tokens automatically. |
| **Lucide React (`lucide-react`)** | Icon library | Provides lightweight, consistent vector icons (cart, leaf, search, shield, truck). |

### Backend (`backend/package.json`)
| Technology | Role | Why It Is Used |
|---|---|---|
| **Node.js** | JavaScript runtime | Runs the backend server using the same language (JavaScript) as the frontend. |
| **Express (`express`)** | Web framework | Organizes REST API endpoints, route parameters, JSON body parsing, and middleware pipelines. |
| **Mongoose (`mongoose`)** | MongoDB ODM | Defines schemas, field validation, references (`ObjectId`), `pre('save')` hooks, and query helpers. |
| **MongoDB / MongoDB Atlas** | NoSQL database | Stores flexible JSON-like documents for products, users, embedded carts, and order snapshots. |
| **bcryptjs (`bcryptjs`)** | Password hashing | Hashes passwords with a salt before storing them so plain-text passwords are never saved in the database. |
| **jsonwebtoken (`jsonwebtoken`)** | Authentication tokens | Issues and verifies signed JWTs for stateless user authentication across API requests. |
| **cors (`cors`)** | Cross-origin control | Allows the deployed frontend origin (Vercel) or local Vite dev server to call the backend API safely. |
| **dotenv (`dotenv`)** | Environment config | Loads secrets and configuration (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`) from `.env` files. |

---

## 3. Folder Structure

### Frontend (`frontend/`)
```text
frontend/
├── index.html                  # Root HTML page loading Google Fonts and src/main.jsx
├── vercel.json                 # SPA rewrite rule so direct URL refreshes work on Vercel
├── public/images/              # Local product & hero photographs served statically
└── src/
    ├── main.jsx                # Mounts <App /> into #root and imports global CSS
    ├── App.jsx                 # BrowserRouter, Context Providers, and all Route definitions
    ├── index.css               # Design tokens (Forest Green, Sage, Warm Cream) and layouts
    ├── services/api.js         # Axios instance, JWT interceptor, and grouped API helpers
    ├── utils/currency.js       # formatINR(), FREE_SHIPPING_THRESHOLD (999), SHIPPING_FEE (49)
    ├── context/
    │   ├── AuthContext.jsx     # Logged-in user, JWT session persistence, login/register/logout
    │   ├── CartContext.jsx     # Guest localStorage cart + MongoDB cart + login merge
    │   ├── CompareContext.jsx  # Up to 4 product IDs stored in localStorage for comparison
    │   └── ToastContext.jsx    # Global temporary success/error toast notifications
    ├── components/
    │   ├── Navbar.jsx          # Announcement bar, category dropdown, search, cart/compare counts
    │   ├── Footer.jsx          # Brand summary, category/support links, COD & contact info
    │   ├── ProductCard.jsx     # Reusable product card with Eco Score badge, Add to Cart, Compare
    │   ├── ProtectedRoute.jsx  # Route guard redirecting guests to /login and blocking non-admins
    │   ├── SafeImage.jsx       # Image wrapper falling back to /images/cotton-tote.jpg on error
    │   ├── BrandLogo.jsx       # Reusable SVG basket-and-leaf logo
    │   └── SectionDecor.jsx    # Decorative SVG wave dividers and botanical accents
    └── pages/
        ├── HomePage.jsx        # Hero carousel, categories, featured products, compare spotlight, newsletter
        ├── ShopPage.jsx        # Search, category, price, Eco Score, stock filters, and sorting
        ├── ProductDetailsPage.jsx # Full specs, 4-pillar Eco Score bars, add-to-cart, related items
        ├── CartPage.jsx        # Item quantity controls, free-shipping progress bar, subtotal
        ├── CheckoutPage.jsx    # Delivery address form validation & Cash on Delivery order placement
        ├── ComparePage.jsx     # Side-by-side comparison table (2-4 products) + rubric cards
        ├── LoginPage.jsx       # Customer/Admin login form + demo credential fill buttons
        ├── RegisterPage.jsx    # New customer registration form with validation
        ├── ProfilePage.jsx     # Account summary and quick links to orders, cart, admin
        ├── OrdersPage.jsx      # Customer's past orders list with status & payment badges
        ├── OrderDetailPage.jsx # Confirmation banner, 5-step progress tracker, address, status history
        ├── AdminDashboardPage.jsx # 3-tab admin workspace (Overview, Products/Inventory, Orders)
        ├── AboutPage.jsx       # Sustainability mission and live Eco Score rubric from backend
        └── InfoPage.jsx        # Reusable layout for /privacy and /terms policy pages
```

### Backend (`backend/`)
```text
backend/
├── server.js                   # Express app setup, CORS, JSON middleware, route mounting, startup
├── config/db.js                # connectDB() connecting Mongoose to MONGO_URI
├── models/
│   ├── User.js                 # User schema, embedded cartItemSchema, bcrypt pre-save & matchPassword
│   ├── Product.js              # Product schema, 8 categories, 4 Eco Score pillars & pre-save calculation
│   ├── Order.js                # Order schema, item snapshots, COD fields, statusHistory
│   └── Subscriber.js           # Unique lowercase email schema for newsletter subscribers
├── routes/
│   ├── authRoutes.js           # /api/auth/*
│   ├── productRoutes.js        # /api/products/*
│   ├── cartRoutes.js           # /api/cart/* (all protected)
│   ├── orderRoutes.js          # /api/orders/* (customer + admin endpoints)
│   ├── adminRoutes.js          # /api/admin/stats (admin only)
│   └── newsletterRoutes.js     # /api/newsletter
├── controllers/
│   ├── authController.js       # registerUser, loginUser, getUserProfile
│   ├── productController.js    # getProducts, getCategories, compareProducts, getEcoRubric, CRUD
│   ├── cartController.js       # formatCartResponse, getCart, addToCart, updateCartItem, remove, clear
│   ├── orderController.js      # createOrder, getMyOrders, getOrderById, getAllOrders, status updates, stats
│   └── newsletterController.js # subscribeNewsletter
├── middleware/
│   ├── authMiddleware.js       # protect (JWT verification) & adminOnly (role check)
│   └── errorMiddleware.js      # notFound (404) & errorHandler (centralized Mongoose/API error JSON)
├── utils/
│   └── ecoScore.js             # ECO_SCORE_RUBRIC, clamp(), calculateEcoScore(), getEcoGrade()
├── seed/
│   └── seedData.js             # Non-destructive seeder for 16 products, 2 users, 2 orders, 1 subscriber
└── tests/
    ├── deployment.test.js      # Tests /, /api/health, CORS origin filtering, and 404 JSON
    └── seed.test.js            # Tests that seedDatabase() never calls deleteMany and skips duplicates
```

---

## 4. Important Files & Responsibilities

- **`frontend/src/App.jsx`**: Wraps the app in `<BrowserRouter>`, `<ToastProvider>`, `<AuthProvider>`, `<CartProvider>`, and `<CompareProvider>`. Notice `CartProvider` is placed inside `AuthProvider` because `CartContext` reads `isAuthenticated` to switch between `localStorage` and MongoDB.
- **`frontend/src/services/api.js`**: Centralizes `API_BASE_URL` (`import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`) and creates one Axios instance (`api`). Every protected API call automatically includes the JWT via `api.interceptors.request.use(...)`.
- **`backend/server.js`**: Configures `trust proxy`, dynamic CORS validation via `getAllowedOrigins()`, JSON parsing, `/api/health`, mounts all 6 feature route modules, and registers `notFound` + `errorHandler` last. Exports `app` without binding a port when imported by tests (`if (require.main === module)`).
- **`backend/utils/ecoScore.js`**: Holds the 4-pillar `ECO_SCORE_RUBRIC`, `calculateEcoScore()`, and `getEcoGrade()`. Used by both `Product.js` (on save) and `productController.js` (for comparison and `/eco-rubric`).

---

## 5. Frontend-to-Backend Communication

1. **User action in React** (e.g., clicking "Add to Cart" or submitting the Checkout form).
2. **Page or Context calls `services/api.js`** (e.g., `orderAPI.create({ shippingAddress, paymentMethod: 'COD' })`).
3. **Axios Request Interceptor** reads `ecobasket_token` from `localStorage` and adds `Authorization: Bearer <token>` to the request headers.
4. **Express Router (`backend/server.js` -> `routes/*.js`)** matches the URL and HTTP method.
5. **Middleware (`protect`, `adminOnly`)** runs before the controller on private/admin routes.
6. **Controller** validates inputs, queries MongoDB via Mongoose models, and sends JSON:
   ```json
   {
     "success": true,
     "message": "...",
     "data": { }
   }
   ```
   Errors are forwarded with `next(error)` to `errorMiddleware.js`, which returns `{ "success": false, "message": "..." }`.
7. **React updates state** (`setState` / Context) and displays the new UI or a toast error message.

---

## 6. Database Models & Relationships (MongoDB + Mongoose)

EcoBasket uses **4 Mongoose models** in `backend/models/`:

1. **`User` (`User.js`)**:
   - Fields: `name`, `email` (unique, lowercase), `password` (`select: false`), `role` (`'customer'` | `'admin'`), `cart`.
   - **Relationship**: `cart` is an **embedded array** of `cartItemSchema` subdocuments, where each entry holds `product` (`ObjectId` referencing `Product`) and `quantity`.
   - **Hooks & Methods**: `pre('save')` hashes `password` using `bcryptjs` only when `this.isModified('password')`; `matchPassword()` compares a login password against the stored hash.

2. **`Product` (`Product.js`)**:
   - Fields: `name`, `description`, `price`, `category` (enum of 8 categories in `PRODUCT_CATEGORIES`), `image`, `stock`, `rating`, `numReviews`, `featured`, `ecoBadge`, `material`, `reusability`, `packagingType`, `sustainabilityCharacteristics` (`[String]`), and 4 pillar scores + `ecoScore`.
   - **Hook**: `pre('save')` calls `calculateEcoScore()` so `ecoScore` is always clamped and summed accurately.

3. **`Order` (`Order.js`)**:
   - Fields: `orderId` (unique string like `ECO-2026-A3F9B2`), `user` (`ObjectId` referencing `User`), `items` (`[orderItemSchema]`), `shippingAddress`, `paymentMethod` (`'COD'`), `paymentStatus` (`'Pending'` | `'Paid'`), `subtotal`, `shippingCost`, `totalAmount`, `status` (`'Placed'` | `'Confirmed'` | `'Processing'` | `'Shipped'` | `'Delivered'`), `statusHistory`.
   - **Why `orderItemSchema` stores `name`, `image`, and `price` snapshots**: If an admin later edits a product's price or deletes a product, past customer orders still show the exact price and item name from the time of purchase.

4. **`Subscriber` (`Subscriber.js`)**:
   - Fields: `email` (unique, lowercase, regex-validated). Stores newsletter signups from the homepage.

---

## 7. Authentication & Authorization

### Authentication (Who are you?)
- **Registration (`POST /api/auth/register`)**: Validates input, checks duplicate email, forces `role: 'customer'` (so nobody can register themselves as an admin), saves the user (password hashed by `User` `pre('save')` hook), and returns `{ user, token }`.
- **Login (`POST /api/auth/login`)**: Explicitly selects `+password` (since `select: false` hides it by default), verifies password via `user.matchPassword(password)`, signs a JWT with `{ id: user._id, role: user.role }` using `JWT_SECRET` (default expiry `7d`), and returns `{ user, token }`.
- **Frontend Persistence (`AuthContext.jsx`)**: Saves `ecobasket_token` and `ecobasket_user` in `localStorage`. On app startup/refresh, `useEffect` calls `GET /api/auth/profile` to verify the token with the backend; if invalid or expired, `AuthContext` clears `localStorage` and logs the user out.

### Authorization (What are you allowed to do?)
EcoBasket enforces **defense-in-depth** at two levels:
1. **Frontend (`ProtectedRoute.jsx`)**: Redirects unauthenticated users to `/login` (remembering `location` so they return to their target page after login) and shows "Admin Access Required" if `adminOnly` is true and `!isAdmin`.
2. **Backend (`authMiddleware.js`)**:
   - `protect`: Verifies the `Bearer` JWT, loads the user from MongoDB (`.select('-password')`), and sets `req.user`.
   - `adminOnly`: Checks `req.user.role === 'admin'`; otherwise returns HTTP `403 Forbidden`.
   - `getOrderById` in `orderController.js` also checks ownership: only the order's creator (`orderOwnerId === req.user._id.toString()`) or an `'admin'` can view an order.

---

## 8. Core Feature Flows

### A. Product Browsing & Search (`HomePage.jsx`, `ShopPage.jsx`, `ProductDetailsPage.jsx`)
- `HomePage.jsx` uses `Promise.all()` to load featured products, Eco Score-sorted spotlight items, and category counts in parallel.
- `ShopPage.jsx` syncs `category` and `search` with URL query parameters (`useSearchParams`), debounces filter changes by `200ms` using `setTimeout` so typing doesn't spam the API, and sends filter parameters (`search`, `category`, `minPrice`, `maxPrice`, `minEcoScore`, `inStock`, `sort`) to `GET /api/products`.
- `ProductDetailsPage.jsx` loads one product via `GET /api/products/:id` and then fetches related items in the same category.

### B. Shopping Cart (`CartContext.jsx`, `cartController.js`, `CartPage.jsx`)
- **Guest Mode**: Stores cart items in `localStorage` under `ecobasket_guest_cart` and calculates `lineTotal`, `subtotal`, and `itemCount` locally via `calculateGuestCart()`.
- **Logged-In Mode**: Stores cart items in `user.cart` in MongoDB. `formatCartResponse()` populates product details, automatically cleans up any deleted products, and returns `{ items, subtotal, itemCount }`.
- **Guest-to-User Merge**: When a guest logs in or registers, `isAuthenticated` becomes `true`, triggering `loadCart()` in `CartContext.jsx`. It loops over `ecobasket_guest_cart`, sends each item to `POST /api/cart`, removes `ecobasket_guest_cart`, and loads the merged database cart.

### C. Product Comparison (`CompareContext.jsx`, `ComparePage.jsx`, `compareProducts`)
- `CompareContext` stores up to **4** selected product IDs in `localStorage` (`ecobasket_compare_ids`).
- When at least 2 IDs are selected, `ComparePage.jsx` calls `GET /api/products/compare?ids=...`.
- `compareProducts()` validates 2–4 IDs, queries MongoDB with `$in`, preserves the user's selection order, attaches `ecoGrade`, calculates `highlights` (`highestEcoScore` and `lowestPrice`), and includes `ECO_SCORE_RUBRIC`.

### D. Checkout & Orders (`CheckoutPage.jsx`, `orderController.js`, `OrdersPage.jsx`, `OrderDetailPage.jsx`)
1. `CheckoutPage.jsx` (protected route) validates delivery fields (`fullName`, `email`, `phone`, `houseNumber`, `addressLine`, `city`, `state`, `postalCode`) and enforces **Cash on Delivery (COD)**.
2. `POST /api/orders` runs `createOrder()` on the backend:
   - Rejects any `paymentMethod` other than `'COD'`.
   - Loads the user's cart from MongoDB (with optional fallback to `req.body.items`).
   - Re-queries every `Product` from MongoDB to verify live stock and calculate `subtotal` **on the server** (never trusting prices sent from the browser).
   - Applies the shipping rule: `subtotal >= 999 ? 0 : 49` (matching `frontend/src/utils/currency.js`).
   - Generates a unique `orderId` (`ECO-YYYY-XXXXXX` via `crypto.randomBytes(3)`).
   - Saves the `Order` with `status: 'Placed'`, `paymentStatus: 'Pending'`, and the first `statusHistory` entry.
   - Decrements each product's `stock` with `$inc: { stock: -item.quantity }` and clears `user.cart = []`.
3. `CheckoutPage.jsx` calls `refreshCart()` to clear the frontend cart state and navigates to `/orders/:id?confirmed=true`.
4. `OrderDetailPage.jsx` renders the confirmation banner, a 5-step progress tracker (`Placed` -> `Confirmed` -> `Processing` -> `Shipped` -> `Delivered`), shipping address, totals, and full `statusHistory`.

---

## 9. Admin Dashboard (`AdminDashboardPage.jsx`, `adminRoutes.js`, `orderController.js`, `productController.js`)

Protected by both `<ProtectedRoute adminOnly>` in React and `protect, adminOnly` on backend routes:
- **Tab 1 – Overview & Analytics**: Calls `GET /api/admin/stats` (`getAdminStats`), which uses `Promise.all()` to run counts (`Product.countDocuments()`, `User.countDocuments()`, `Order.countDocuments()`), low-stock lookup (`stock <= 10`), MongoDB `aggregate()` pipelines for order status counts and total order value, and recent orders.
- **Tab 2 – Products & Inventory**: Supports adding, editing, deleting products, quick `-` / `+` stock adjustments, and local filtering. Shows a live Eco Score preview (`livePreviewEcoScore`) while editing; `updateProduct` calls `product.save()` so the Mongoose `pre('save')` hook recomputes the authoritative score.
- **Tab 3 – Customer Orders**: Filters orders by status (`GET /api/orders?status=...`), updates fulfillment status (`PATCH /api/orders/:id/status`), and records COD cash collection separately (`PATCH /api/orders/:id/payment-status` -> `'Paid'`).

---

## 10. Eco Score Calculation (`backend/utils/ecoScore.js`, `backend/models/Product.js`)

EcoBasket scores every product out of **100 points** across four transparent pillars:
1. **Material Sustainability (`materialScore`)**: `0–30` points (renewable, organic, or recycled material).
2. **Reusability & Lifespan (`reusabilityScore`)**: `0–30` points (how effectively it replaces single-use disposables).
3. **Packaging Impact (`packagingScore`)**: `0–20` points (plastic-free, recycled, or home-compostable packaging).
4. **Lifecycle & Production (`lifecycleScore`)**: `0–20` points (biodegradability, recyclability, low-resource production).

In `ecoScore.js`, `calculateEcoScore()` passes each value through `clamp(value, min, max)` (rounds the number and prevents invalid/negative/overflow scores) and returns their sum as `ecoScore`. `getEcoGrade(score)` maps the total to `'A+ (Exemplary)'` (>= 85), `'A (High Impact)'` (>= 70), `'B (Good)'` (>= 55), or `'C (Standard)'`.

---

## 11. Deployment Architecture

```text
[ User Browser ]
       |
       +---> [ Vercel ] (Static React SPA built via `vite build`)
       |        - `frontend/vercel.json` rewrites all routes to `/index.html`
       |        - Reads `VITE_API_URL` to know the Render backend URL
       |
       +---> [ Render ] (Node.js + Express REST API: `npm start`)
                - `app.set('trust proxy', 1)` for reverse proxy headers
                - `CLIENT_URL` controls allowed CORS origins
                - `GET /api/health` reports server & MongoDB connection state
                       |
                       v
                [ MongoDB Atlas ] (Cloud database via `MONGO_URI`)
```

---

## 12. Important Functions & Code Flows to Know

| Function / Hook | File | What It Does |
|---|---|---|
| `generateToken(user)` | `backend/controllers/authController.js` | Signs JWT containing `{ id, role }` with `JWT_SECRET`. |
| `protect` & `adminOnly` | `backend/middleware/authMiddleware.js` | Verifies Bearer token and checks admin role before protected routes run. |
| `calculateEcoScore(...)` | `backend/utils/ecoScore.js` | Clamps the 4 sustainability pillars and computes `ecoScore` out of 100. |
| `formatCartResponse(userId)` | `backend/controllers/cartController.js` | Populates `cart.product`, drops deleted products, computes `subtotal` & `itemCount`. |
| `createOrder(req, res)` | `backend/controllers/orderController.js` | Validates COD & address, computes prices from DB, saves Order, deducts stock, clears cart. |
| `getAdminStats(req, res)` | `backend/controllers/orderController.js` | Runs `Promise.all` with `countDocuments` and `Order.aggregate` for admin metrics. |
| `api.interceptors.request` | `frontend/src/services/api.js` | Automatically attaches `Authorization: Bearer <token>` from `localStorage`. |
| `loadCart()` | `frontend/src/context/CartContext.jsx` | Merges guest `localStorage` cart into MongoDB on login, or loads guest cart when logged out. |

---

## 13. Likely Professor Viva Questions & Simple, Accurate Answers

**Q1. Why did you choose the MERN stack for EcoBasket?**
> JavaScript is used across the entire project—React on the frontend, Node.js/Express on the backend, and JSON-like documents in MongoDB. This makes data flow clean (JSON everywhere), speeds up development, and fits a modern REST API architecture.

**Q2. How does the frontend communicate with the backend?**
> Through REST API calls made with Axios in `frontend/src/services/api.js`. The Axios instance points to `VITE_API_URL` (or `http://localhost:5000/api` locally) and attaches the user's JWT token automatically in the `Authorization` header.

**Q3. How are passwords stored securely? Can an admin read a customer's password?**
> No. In `backend/models/User.js`, a Mongoose `pre('save')` hook hashes the password using `bcryptjs` with a salt (`genSalt(10)`) whenever the password is created or modified. Also, `select: false` hides the password hash from normal queries.

**Q4. How does JWT authentication work in your project?**
> When a user logs in or registers, `authController.js` creates a signed JWT containing the user's `_id` and `role`. The frontend saves it in `localStorage`. On protected requests, Axios sends `Authorization: Bearer <token>`, and the `protect` middleware verifies the signature with `JWT_SECRET` and attaches `req.user`.

**Q5. How do you prevent a regular customer from accessing Admin APIs?**
> Checking roles only in React (`ProtectedRoute.jsx`) is not enough because someone could call the API directly using Postman or curl. Therefore, every admin route on the backend also uses both `protect` (verifies login) and `adminOnly` (verifies `req.user.role === 'admin'`, returning `403` otherwise).

**Q6. Why did you calculate order subtotal and shipping on the backend instead of trusting totals from React?**
> A user could tamper with client-side JavaScript or send a modified JSON body with a ₹1 price. In `createOrder()`, the backend looks up each `Product` in MongoDB, verifies stock, calculates `subtotal` from the database prices, and applies the shipping rule (`₹0` if `subtotal >= 999`, else `₹49`).

**Q7. Why does `Order.js` store product `name`, `price`, and `image` inside `items` if it already references `Product`?**
> That is an order snapshot. If an admin later updates a product's price or deletes the product from the catalogue, historical orders must still display the exact price and product name the customer agreed to at checkout.

**Q8. Why did you use `product.save()` in `updateProduct` instead of `Product.findByIdAndUpdate()`?**
> `findByIdAndUpdate()` bypasses Mongoose `pre('save')` hooks. Using `product.save()` ensures the `pre('save')` hook in `Product.js` runs automatically and recalculates the 4-pillar `ecoScore` whenever any pillar score is edited.

**Q9. How does the shopping cart work for both guests and logged-in users?**
> Guests store cart items in browser `localStorage` (`ecobasket_guest_cart`). Logged-in users store cart items in the `cart` array of their MongoDB `User` document via `/api/cart`. When a guest logs in, `CartContext.jsx` automatically merges their `localStorage` items into MongoDB and clears the guest copy.

**Q10. How is the Eco Score calculated, and is it a legal certification?**
> It is an educational 100-point rubric implemented in `backend/utils/ecoScore.js` across 4 pillars: Material (30), Reusability (30), Packaging (20), and Lifecycle (20). `calculateEcoScore()` clamps each input to its allowed range and sums them. It is a transparent self-assessed comparison rubric, not a third-party legal certification.

**Q11. Why does `updateOrderStatus` not automatically change `paymentStatus` to `Paid`?**
> Because EcoBasket uses Cash on Delivery (COD). Delivering a parcel and collecting cash are tracked cleanly as separate steps: `PATCH /api/orders/:id/status` updates fulfillment (`Placed` to `Delivered`), while `PATCH /api/orders/:id/payment-status` marks COD cash as `Paid` once collected.

**Q12. What happens on `vercel.json` if a user refreshes `/shop` or `/orders/123`?**
> Because React is a Single Page Application (SPA), Vercel only has one real `index.html` file. The rewrite rule `"source": "/(.*)", "destination": "/index.html"` in `frontend/vercel.json` tells Vercel to serve `index.html` for all routes so React Router can handle the URL cleanly without a 404.

---

## 14. Honest Implementation Notes (Good to Know if Asked)

- **Payment Method**: Currently supports **Cash on Delivery (COD) only**; no online card/UPI gateway is integrated.
- **Admin Revenue Card**: In `getAdminStats()`, `totalRevenue` sums `totalAmount` across all orders (including COD orders whose `paymentStatus` is still `Pending`), so it represents total order value rather than only cash already collected.
- **Checkout Atomicity**: Creating the order, decrementing product stock, and clearing the user's cart run sequentially in `createOrder()` rather than inside a MongoDB multi-document transaction.
- **Automated Tests**: `backend/tests/` tests deployment readiness (`/`, `/api/health`, CORS, 404 JSON) and non-destructive seeding (`seedDatabase`), while end-to-end UI flows are verified manually alongside `npm run build` and `npm run lint`.
