# EcoBasket – Sustainable E-Commerce Platform
### Beginner-Friendly Project Documentation & Viva Preparation Guide

- **Tagline:** Shop Eco-Friendly. Live Sustainably.
- **Technology Stack:** MERN Stack (MongoDB Atlas, Express.js, React.js, Node.js) + Vite & Axios
- **GitHub Repository:** `https://github.com/Muhammad-Nuaym/EcoBasket-Compact`
- **Live Frontend Website (Vercel):** `https://ecobaskets.vercel.app/`
- **Live Backend Server (Render):** `https://ecobasket-backend.onrender.com`
- **Database:** MongoDB Atlas Cloud Database (`users`, `products`, `orders`)

---

## 1. Understanding EcoBasket

### What is EcoBasket?
**EcoBasket** ("Shop Eco-Friendly. Live Sustainably.") is an online shopping website built specifically for eco-friendly everyday products in India, priced in **Indian Rupees (₹)**. Just like Amazon or Flipkart, customers can open EcoBasket in a web browser, browse categories, search for items, add products to a shopping cart, and place orders for home delivery.

What makes EcoBasket special is its focus on sustainability. Every product has a clear **Eco Score out of 100** that tells shoppers how eco-friendly the item really is, along with a **Compare** tool to check up to 4 products side by side before buying.

### Why Did We Build It?
We built EcoBasket to learn and demonstrate how a complete, real-world full-stack web application works from start to finish using the **MERN stack** (`MongoDB`, `Express.js`, `React.js`, `Node.js`). We also wanted to show how web applications solve an everyday consumer problem: making sustainable shopping simple, transparent, and trustworthy.

### What Problem Does It Solve?
When people try to buy eco-friendly products on regular shopping sites, they face three common problems:

1. **"Greenwashing" (Fake or Vague Eco Claims):** Many products say *"Green"* or *"Natural"* without showing real reasons. **EcoBasket solves this** by showing a 4-part **100-point Eco Score** (Material, Reusability, Packaging, and Lifecycle) on every product page. *(Note: This Eco Score is an educational scoring system created for our project, not an official government or legal certificate.)*
2. **Hard to Compare Sustainable Choices:** Shoppers normally open many browser tabs to compare price and eco impact. **EcoBasket solves this** with the `/compare` page, where customers compare 2 to 4 products together in one simple table.
3. **Cart Loss & Checkout Confusion:** Many beginner websites lose your cart if you are not logged in first, or trust prices sent by the browser. **EcoBasket solves this** by saving a guest's cart in the browser (`localStorage`), automatically merging it into the database when they log in, and calculating the final **Cash on Delivery (COD)** total safely on the backend server.

### Who Will Use EcoBasket?
- **Guest Visitors:** Anyone opening `ecobaskets.vercel.app` can browse products, filter by category or Eco Score, compare items, and add items to a temporary cart without creating an account.
- **Registered Customers:** Signed-in shoppers keep their cart saved across devices, check out using **Cash on Delivery (COD)**, and track their delivery steps on their orders page.
- **Store Administrators (Admins):** An authorized admin user logs into the protected **Admin Dashboard (`/admin`)** to view store statistics, add or edit products, update stock counts, advance order delivery stages, and mark COD payments as paid.

### Main Features at a Glance
- 8 eco-friendly categories (`Personal Care`, `Reusable Drinkware`, `Bags & Accessories`, `Sustainable Clothing`, `Indoor Plants`, `Organic Food`, `Recycled Goods`, `Household Products`) with 16 pre-loaded products.
- Keyword search, category filters, price/Eco Score filters, and sorting on the Shop page.
- 100-point **Eco Score** badge and 2–4 product **Compare** matrix with *Top Eco Score* and *Best Value* tags.
- **Hybrid Cart** (works for both guests and logged-in users) + **Cash on Delivery Checkout** (`₹49` delivery below `₹999`, free at `₹999+`). *(Online card/UPI payment gateways are not part of the current version.)*
- 5-stage **Order Tracking** and role-protected **Admin Dashboard**.

---

## 2. How the Entire Project Works

Imagine a real customer named **Aarav** visiting EcoBasket for the first time, buying a Bamboo Toothbrush, and later the **Admin** updating his order. Here is the exact step-by-step story from start to finish:

1. **Step 1 — Opening the Website:**  
   Aarav types `https://ecobaskets.vercel.app/` in his browser. **Vercel** sends the **React** website (`HTML`, `CSS`, and `JavaScript` files) to his browser. React draws the Homepage, Navigation Bar, and Hero Banner.
2. **Step 2 — Browsing & Loading Live Products:**  
   Right as the Homepage and Shop page open, the frontend asks the backend server on **Render** (`https://ecobasket-backend.onrender.com/api/products`) for the product list. The backend checks **MongoDB Atlas** and sends back the 16 products as simple **JSON** text so React can show product cards with photos, prices (`₹`), and Eco Scores.
3. **Step 3 — Adding to Cart as a Guest:**  
   Aarav is not logged in yet, but clicks **Add to Cart** on a Cotton Tote Bag (`₹299`). Because he is a guest, EcoBasket stores this item safely in his browser's own storage (`localStorage` under `ecobasket_guest_cart`), and the cart icon badge updates to `1`.
4. **Step 4 — Registering or Logging In:**  
   Aarav clicks **Proceed to Checkout**, which sends him to `/login`. He registers a new account (or logs in). The backend verifies his password securely, creates a **JWT** digital pass (token), and sends it to the browser. As soon as Aarav logs in, EcoBasket's `CartContext` automatically takes the Cotton Tote Bag from browser storage, sends it to the backend (`POST /api/cart`), and saves it into his user record in MongoDB!
5. **Step 5 — Placing a Cash on Delivery (COD) Order:**  
   On the Checkout page, Aarav types his home address and chooses **Cash on Delivery (COD)**. When he clicks **Place Order**, the frontend sends his address and login token to `POST /api/orders`. On the backend, Express checks the real prices and stock in MongoDB, calculates shipping (`₹49` since `₹299 < ₹999`, making total `₹348`), reduces the product's stock count in the database, clears Aarav's cart, and creates an order ID like `ECO-2026-A3F9B2`.
6. **Step 6 — Tracking & Admin Management:**  
   Aarav immediately sees his confirmation screen and 5-step tracker starting at **Placed**. Later, the store **Admin** logs in, opens `/admin`, checks the order list, changes Aarav's order status from **Placed** to **Confirmed** → **Shipped** → **Delivered**, and after collecting the `₹348` cash at delivery, marks payment status as **Paid**.

---

## 3. Technology Stack

Every full-stack web project uses a team of tools working together. Below is what each technology in EcoBasket is, why we chose it, and an example of how it helps EcoBasket work.

| Technology | Simple Meaning | Why We Use It | Where Used & EcoBasket Example |
|---|---|---|---|
| **MongoDB & MongoDB Atlas** | A flexible cloud database that stores information as JSON-like records called *documents*. | Easy to store nested items like a user's cart list or an order's list of purchased items without complex table joins. | Stores `users`, `products`, and `orders` in the cloud (`backend/config/db.js`). Example: Saving Aarav's order document `ECO-2026-A3F9B2`. |
| **Express.js** | A lightweight helper framework running on Node.js that listens for web requests and sends answers back. | Makes creating API URLs (`/api/products`, `/api/orders`), checking logins, and handling errors clean and organized. | Used across `backend/server.js`, `routes/`, `middleware/`, and `controllers/`. Example: Handling a request to `GET /api/products`. |
| **React.js** | A JavaScript library for building interactive screens using reusable building blocks called *components*. | Updates only the parts of the page that change instead of reloading the entire website on every click. | Used across `frontend/src/` (`App.jsx`, `pages/`, `components/`). Example: Updating the Cart count badge immediately when adding a product. |
| **Node.js** | A runtime environment that lets us run JavaScript code directly on a backend server (outside a browser). | Lets us write both frontend and backend in **one language (JavaScript)** and run built-in tests (`node --test`). | Runs the Express backend (`backend/server.js`) on Render and our local laptop. Example: Running `npm start` to turn on the backend API. |
| **Vite** | A fast modern build tool and local development server for React websites. | Starts in a second during coding and bundles React files into fast static files (`frontend/dist/`) for Vercel. | Configured in `frontend/vite.config.js`. Example: Running `npm run build` before deploying EcoBasket to Vercel. |
| **Axios** | A library that helps the React frontend send HTTP requests (`GET`, `POST`) to the backend API. | Automatically attaches the user's JWT login token to requests and gives clean JSON responses. | Configured in `frontend/src/services/api.js`. Example: `productAPI.getAll()` fetches all products from Render. |
| **React Router** | A tool that matches browser URLs (`/shop`, `/cart`, `/admin`) to the right React page component. | Gives multi-page navigation inside a Single Page Application (SPA) without refreshing the browser tab. | Configured in `frontend/src/App.jsx` with 15 routes. Example: Clicking a product card opens `/products/:id` smoothly. |
| **Mongoose** | A translator library between Node.js and MongoDB that checks rules (schemas) before saving data. | Prevents invalid data (like negative prices or missing emails) and runs automatic helpers before saving. | Defined in `backend/models/` (`User.js`, `Product.js`, `Order.js`). Example: Automatically computing `ecoScore` before saving a product. |
| **JWT (`jsonwebtoken`)** | Creates a signed digital login pass (token) that proves who the user is on future requests. | Keeps login stateless — the backend checks the token signature without storing sessions in server memory. | Used in `authController.js` & `authMiddleware.js`. Example: Allowing a logged-in user to view `/orders`. |
| **bcryptjs** | A security library that scrambles (hashes) passwords into unreadable text before saving them. | Even if someone opens the database, nobody can read the customer's real password. | Used in `backend/models/User.js`. Example: Checking password during login with `bcrypt.compare()`. |

---

## 4. Project Architecture

When people talk about **System Architecture**, they simply mean: **how do the three main parts of the website talk to each other?**

In EcoBasket, there are three main layers, also called a **3-Tier Architecture**:
1. **Frontend (Client)** — What the user sees and clicks in the browser (built with React, hosted on **Vercel**).
2. **Backend (Server)** — The brain that checks rules, calculates totals, and enforces security (built with Node + Express, hosted on **Render**).
3. **Database** — The storage room that remembers users, products, and orders forever (hosted on **MongoDB Atlas**).

```
+-----------------------------------------------------------------------------+
|                        1. USER'S WEB BROWSER                                |
|    React Frontend (hosted on Vercel: https://ecobaskets.vercel.app)         |
|    - Shows pages (Home, Shop, Cart, Checkout, Admin)                        |
|    - Stores guest cart & login token (JWT) in localStorage                  |
+-----------------------------------------------------------------------------+
                                      |
          Axios sends HTTPS JSON requests (with Bearer JWT token)
                                      v
+-----------------------------------------------------------------------------+
|                        2. BACKEND API SERVER                                |
|    Node.js + Express (hosted on Render: ecobasket-backend.onrender.com)     |
|    - Routes decide which controller handles the URL (/api/products, /orders)|
|    - Middleware checks login token (protect) & Admin role (adminOnly)       |
|    - Controllers check stock, calculate Eco Score & ₹ shipping totals       |
+-----------------------------------------------------------------------------+
                                      |
             Mongoose reads and writes JSON/BSON documents over TLS
                                      v
+-----------------------------------------------------------------------------+
|                        3. CLOUD DATABASE                                    |
|    MongoDB Atlas (Collections: users, products, orders)                     |
|    - Permanently saves accounts, store inventory & customer orders          |
+-----------------------------------------------------------------------------+
```

### How They Communicate (Step-by-Step)
- **Step 1 — User Clicks:** A user interacts with a React page (for example, clicking **Place Order**).
- **Step 2 — Frontend Sends Request:** `frontend/src/services/api.js` uses **Axios** to send an HTTPS message to the Render backend URL (for example, `POST https://ecobasket-backend.onrender.com/api/orders`). If the user is logged in, Axios automatically attaches their **JWT token** in the header.
- **Step 3 — Backend Checks Security & Rules:** Express checks **CORS** (making sure the request came from our allowed website), verifies the login token in **middleware**, and hands the request to a **controller** function.
- **Step 4 — Database Read/Write:** The controller uses a **Mongoose model** to read or save information in **MongoDB Atlas**.
- **Step 5 — Answer Returns to Screen:** MongoDB sends the saved record back to Express, Express sends a clean JSON answer (`{ success: true, data: ... }`) back to React, and React updates the user's screen immediately.

---

## 5. Project Folder Structure

EcoBasket is cleanly divided into two main folders inside `EcoBasket-main/`:
- **`frontend/`** — Everything that runs inside the user's web browser.
- **`backend/`** — Everything that runs on our Node.js server and talks to MongoDB.

*(Root files like `.gitignore` keep passwords/`.env` and heavy `node_modules` folders out of GitHub, while `README.md` explains how to run the project.)*

### 5.1 Important Frontend Folders & Files (`frontend/`)

| Folder / File | Simple Responsibility | EcoBasket Example |
|---|---|---|
| **`frontend/src/`** | The main source code folder holding all React screens, logic, styles, and helper files. | `src/main.jsx` starts React, and `src/App.jsx` connects every URL path (like `/shop` or `/cart`) to its screen. |
| **`frontend/src/components/`** | Small, reusable UI pieces used across multiple pages so we do not repeat code. | `ProductCard.jsx` draws one product box (image, Eco Score badge, `₹` price, Add button) reused on Home and Shop pages. `Navbar.jsx` and `ProtectedRoute.jsx` also live here. |
| **`frontend/src/pages/`** | Complete web screens that appear when a user visits a URL route. | `ShopPage.jsx` shows search & filters (`/shop`), `CheckoutPage.jsx` handles address & COD checkout (`/checkout`), and `AdminDashboardPage.jsx` runs `/admin`. |
| **`frontend/src/context/`** | Shared global "memory boxes" accessible from anywhere in the app without passing props down step by step. | `AuthContext.jsx` remembers who is logged in; `CartContext.jsx` manages guest and user carts; `CompareContext.jsx` tracks up to 4 compared items; `ToastContext.jsx` shows popup alerts. |
| **`frontend/src/services/api.js`** | Our single central "messenger" file where Axios is set up to talk to the backend API. | Instead of typing full backend URLs everywhere, pages call `productAPI.getAll()` or `orderAPI.create(data)`, and `api.js` automatically attaches the user's JWT token. |

### 5.2 Important Backend Folders & Files (`backend/`)

| Folder / File | Simple Responsibility | EcoBasket Example |
|---|---|---|
| **`backend/server.js`** | The starting point (main door) of the backend server. Turns on Express, CORS, routes, and error handling. | Checks `JWT_SECRET`, connects to MongoDB, listens on port `5000` (or Render's port), and replies to `/api/health` checks. |
| **`backend/config/db.js`** | A dedicated helper file whose only job is connecting our backend safely to MongoDB Atlas. | `connectDB()` reads `MONGO_URI` from `.env` and connects Mongoose; if the database fails to connect, it stops the server cleanly with an error log. |
| **`backend/routes/`** | The traffic signs / address book that forward each API URL to the right controller function. | `productRoutes.js` sends `GET /api/products` to `getProducts`, while `DELETE /api/products/:id` passes through admin checks first. |
| **`backend/controllers/`** | The "workers" containing the real business logic for each task. | `orderController.js` checks product stock, adds `₹49` shipping if under `₹999`, subtracts stock, and saves the new order. |
| **`backend/models/`** | Blueprints (Mongoose schemas) describing what every MongoDB document must look like. | `Product.js` defines fields like `name`, `price`, `stock`, and `ecoScore`; `User.js` hashes passwords automatically before saving. |
| **`backend/middleware/`** | Security and error-checking guards that inspect requests *before* or *after* controllers run. | `authMiddleware.js` has `protect` (verifies JWT login) and `adminOnly` (blocks non-admins with HTTP `403`). `errorMiddleware.js` formats errors into clean JSON. |

> **Other Helpful Folders:** `backend/utils/ecoScore.js` holds the 4-pillar Eco Score calculator, `backend/seed/seedData.js` safely loads our 16 starter products and demo accounts once, and `frontend/public/images/` stores our 21 product and category `.jpg` photos.

---

## 6. Frontend Explained

### What Does React Do?
**Simple Meaning:** React is a JavaScript library that builds the visual part of the website (what you see and click) and updates the screen automatically whenever data changes.  
**EcoBasket Example:** When a customer types `"bamboo"` in the search bar on `ShopPage.jsx`, React hides unrelated products and updates the screen cleanly in milliseconds without reloading the browser page.

### Components vs. Pages
- **Components (`components/`):** Small building blocks reused in many places. Examples: `Navbar.jsx` (top bar), `Footer.jsx` (bottom links), `SafeImage.jsx` (replaces broken images with `/images/cotton-tote.jpg`), and `ProductCard.jsx`.
- **Pages (`pages/`):** Full screens mapped to browser links in `App.jsx` via **React Router** (`<Routes>`). Examples: `HomePage.jsx` (`/`), `ProductDetailsPage.jsx` (`/products/:id`), `ComparePage.jsx` (`/compare`), `CartPage.jsx` (`/cart`), `OrdersPage.jsx` (`/orders`), and `AdminDashboardPage.jsx` (`/admin`).

### Props and State (Two Essential React Concepts)
- **Props (Properties):** Read-only data passed **from a parent component down to a child component** (like giving arguments to a function).  
  *EcoBasket Example:* `ShopPage.jsx` fetches 16 products from the backend and passes each one down using `<ProductCard product={item} />`. `ProductCard` reads `product.name` and `product.price` from props, but cannot rewrite them.
- **State (`useState`):** Changeable memory **owned inside a component** that triggers a screen refresh when updated.  
  *EcoBasket Example:* Inside `ProductCard.jsx`, `const [adding, setAdding] = useState(false)` remembers whether the **Add to Cart** button is currently loading so the user cannot double-click by accident.

### How Context API Shares Global Memory (`context/`)
Normally, passing data through 5 components by props is messy. **Context API** puts important data into a shared cloud inside React so any page can grab it directly:
1. **`AuthContext`:** Stores the logged-in user and JWT token (`ecobasket_token` and `ecobasket_user` in `localStorage`). Every time the site opens or refreshes, `AuthContext` asks the backend (`GET /api/auth/profile`) to confirm the token is still valid.
2. **`CartContext`:** Placed *inside* `AuthContext` in `App.jsx` so it always knows if a user is logged in (`isAuthenticated`).
   - **If Guest:** Reads and saves items locally in `localStorage` (`ecobasket_guest_cart`).
   - **If Logged In:** Sends and loads cart items directly from MongoDB using `/api/cart`. When a guest logs in, `CartContext` merges their local items into their MongoDB cart and deletes the guest copy.
3. **`CompareContext`:** Remembers up to 4 selected product IDs in `localStorage` (`ecobasket_compare_ids`).
4. **`ToastContext`:** Shows floating green success or red error messages for 3.2 seconds (e.g., *"Added to cart!"*).

### How the Frontend Talks to the Backend
Every frontend page avoids writing raw `fetch()` URLs. Instead, all API calls live in **`frontend/src/services/api.js`** using **Axios**. Axios uses a single `API_BASE_URL` (pointing to Render in production, or `http://localhost:5000/api` locally) and runs a **request interceptor** that automatically reads `ecobasket_token` from `localStorage` and attaches `Authorization: Bearer <token>` on every API request.

---

## 7. Backend Explained

### Node.js & Express.js
- **Node.js:** Lets JavaScript run directly on a server computer instead of inside a web browser. It executes `backend/server.js`.
- **Express.js:** Sits on top of Node.js and organizes incoming web requests cleanly so we do not have to write messy low-level networking code.

### Routes, Middleware, Controllers & Models (Simple Analogy)
Think of a customer entering a restaurant:
1. **Routes (`backend/routes/`):** The **Receptionist** who checks the request URL + action (`GET /api/products`, `POST /api/cart`) and points it to the right department.
2. **Middleware (`backend/middleware/`):** The **Security Guard** who checks if your request is allowed before reaching the kitchen.
   - `protect`: Checks the `Authorization: Bearer <token>` JWT header, finds the user in MongoDB, and attaches `req.user` (without the password). If missing or fake, stops right there with **401 Unauthorized**.
   - `adminOnly`: Checks if `req.user.role === 'admin'`. If a normal customer tries to open admin APIs, stops them with **403 Access Denied**.
   - `errorHandler`: Catches unexpected mistakes (like invalid product IDs) and sends neat JSON messages back instead of crashing the server.
3. **Controllers (`backend/controllers/`):** The **Chef** who performs the actual work: reading inputs, checking business rules (such as inventory limits and shipping costs), and calling the database.
4. **Models (`backend/models/`):** The **Storehouse Blueprint** (Mongoose schemas) that validates data fields and reads/writes records inside MongoDB Atlas.

### Step-by-Step Backend Example: Adding a Product to the Cart
Let's trace what happens on the backend when a logged-in customer clicks **Add to Cart** on `Bamboo Bottle (₹599)`:

```
React CartContext
  |-- POST /api/cart  { productId: "...", quantity: 1 }  (+ Bearer JWT Header)
  v
backend/routes/cartRoutes.js
  |-- Sees POST '/' -> sends request through `protect` middleware first
  v
backend/middleware/authMiddleware.js (`protect`)
  |-- Verifies JWT with JWT_SECRET -> loads User from MongoDB into req.user
  v
backend/controllers/cartController.js (`addToCart`)
  |-- 1. Checks product exists in MongoDB and has stock > 0
  |-- 2. Checks requested quantity <= product.stock
  |-- 3. Updates user.cart array and calls await user.save()
  |-- 4. Formats updated cart items, itemCount, and subtotal
  v
Response sent back as JSON: HTTP 200 { success: true, data: { items, subtotal, itemCount } }
```

Because `addToCart` checks stock on the **backend server** (not just in the browser), even a clever user editing browser JavaScript cannot add 500 items if only 10 exist in MongoDB!

---

## 8. Database Explained

### MongoDB vs. MongoDB Atlas
- **MongoDB:** A **NoSQL database** that stores information as flexible **documents** (very similar to JavaScript JSON objects) grouped inside **collections** (similar to folders or tables in SQL).
- **MongoDB Atlas:** The **cloud hosting service** for MongoDB. Instead of installing and keeping MongoDB running only on one student laptop, EcoBasket connects to MongoDB Atlas over the internet so the live Render backend and multiple teammates always share the same live store database.

### EcoBasket's Three Collections
Using **Mongoose** (`backend/models/`), EcoBasket manages 3 core collections in MongoDB Atlas (all recording `createdAt` and `updatedAt` timestamps automatically):

1. **`users` Collection (`User.js`)**  
   *Stores:* Customer and admin accounts plus each signed-in customer's persistent shopping cart.  
   *Important Fields:* `name`, `email` (unique, lowercase), `password` (encrypted hash, hidden by default), `role` (`"customer"` or `"admin"`), and `cart` (a list of `{ product, quantity }`).  
   *Simple Example:* `{ name: "Aarav", email: "aarav@example.com", role: "customer", cart: [{ product: "65f...", quantity: 2 }] }`.  
   *Smart Protection:* A Mongoose `pre('save')` hook automatically scrambles (`bcryptjs`) any new or changed password before saving.

2. **`products` Collection (`Product.js`)**  
   *Stores:* Everything shown in the EcoBasket shop catalogue.  
   *Important Fields:* `name`, `description`, `price` (in `₹`), `category` (one of 8 fixed categories), `image`, `stock`, `featured`, `ecoBadge`, sustainability details (`material`, `reusability`, `packagingType`, `sustainabilityCharacteristics`), and the 4 Eco Score pillars (`materialScore` 0–30, `reusabilityScore` 0–30, `packagingScore` 0–20, `lifecycleScore` 0–20) plus total `ecoScore` (0–100).  
   *Smart Rule:* A Mongoose `pre('save')` hook automatically clamps and sums the 4 pillars into `ecoScore`, so total scores never go above 100.

3. **`orders` Collection (`Order.js`)**  
   *Stores:* Completed **Cash on Delivery (COD)** purchases and delivery progress.  
   *Important Fields:* Readable `orderId` (e.g., `ECO-2026-A3F9B2`), `user` reference, `items` (a saved copy of `name`, `image`, `price`, `quantity`), `shippingAddress`, `paymentMethod` (`"COD"`), `paymentStatus` (`"Pending"` or `"Paid"`), `subtotal`, `shippingCost` (`₹0` or `₹49`), `totalAmount`, `status` (`Placed`, `Confirmed`, `Processing`, `Shipped`, `Delivered`), and `statusHistory` timeline notes.  
   *Why Copy Item Details in Orders?* Saving `name` and `price` directly inside `Order.items` means if an admin raises a product's price next month, Aarav's old order receipt still shows the exact price he paid.

---

## 9. Main Features and Their Working

### 1. Registration & Login
- **How it works:** New users register on `/register` (`POST /api/auth/register`). The backend checks all inputs, enforces at least 6 password characters, forces `role: 'customer'` (so nobody can register as an admin), hashes the password with `bcryptjs`, saves the user in MongoDB, and returns a **JWT token** good for 7 days.
- Existing users log in on `/login` (`POST /api/auth/login`). `loginUser` compares the typed password against the hashed password using `user.matchPassword()`. Both wrong email and wrong password return the exact same `"Invalid email or password."` error so attackers cannot guess which emails have accounts.

### 2. Product Browsing, Search & Filtering
- **Homepage (`/`)**: Loads Featured Products, Top Eco Score picks, and live category counts at the same time (`Promise.all`), plus a 3-slide banner carousel.
- **Shop Page (`/shop`)**: Syncs search and category filters right into the web URL (e.g., `/shop?category=Indoor+Plants`) so refreshing or sharing links works. To keep the server fast, `ShopPage.jsx` waits **200 milliseconds** after the user finishes typing (debouncing) before querying `GET /api/products`. Users can also filter by INR price, minimum Eco Score, in-stock items, and 6 sort options.

### 3. Shopping Cart (Guest Cart vs. Logged-In Cart)
- **Guest Cart:** Guests can click **Add to Cart** immediately without logging in. Items are stored inside browser `localStorage` (`ecobasket_guest_cart`), and totals (`subtotal`, `itemCount`, `₹999` free-shipping progress bar) update right on `CartPage.jsx`.
- **Logged-In Cart & Auto-Merge:** When logged in, every `+`, `-`, remove, or clear click calls `/api/cart` so MongoDB saves the cart permanently. Best of all, when a guest signs in, `CartContext.jsx` automatically uploads every guest item to `/api/cart`, deletes the guest key, and loads the merged database cart.

### 4. Eco Score (Project-Defined Educational Scoring System)
- Instead of unverified buzzwords, every product in EcoBasket receives an **Eco Score from 0 to 100**, calculated by `backend/utils/ecoScore.js` across 4 clear pillars:
  - **Material Sustainability (`0–30`)**: Renewable, organic, or recycled materials.
  - **Reusability & Lifespan (`0–30`)**: Replaces single-use plastics and lasts long.
  - **Packaging Impact (`0–20`)**: Minimal, plastic-free, or compostable packaging.
  - **Lifecycle & Production (`0–20`)**: Biodegradable, repairable, or recyclable at end of life.
- `getEcoGrade()` assigns friendly badges: **`A+ (Exemplary)`** (`>= 85`), **`A (High Impact)`** (`70–84`), **`B (Good)`** (`55–69`), or **`C (Standard)`** (`< 55`). *During viva, clearly state this is an educational project scoring rubric built by us, not an external government certification.*

### 5. Side-by-Side Product Comparison (`/compare`)
- Shoppers click the scale icon on any 2 to 4 products (`CompareContext` saves IDs in `localStorage`).
- Opening `/compare` sends those IDs to `GET /api/products/compare?ids=...`. The backend preserves the exact order selected and highlights the **Top Eco Score** and **Best Value** (lowest price) items inside a clean side-by-side matrix.

### 6. Checkout, Cash on Delivery (COD) & Order Tracking
- Opening `/checkout` requires login (`ProtectedRoute`). The customer fills in delivery details and places a **Cash on Delivery (COD)** order. *(EcoBasket deliberately supports COD only; online UPI/card gateways are not implemented.)*
- When `orderController.createOrder` runs on the backend, it **ignores client totals**, looks up live product prices and stock from MongoDB, applies free shipping at `₹999+` (or `₹49` below `₹999`), saves the `Order` (`ECO-YYYY-XXXXXX`), subtracts purchased quantities from product stock (`$inc`), and clears the user's cart.
- Customers open `/orders` or `/orders/:id` to view a **5-step visual progress bar** (`Placed → Confirmed → Processing → Shipped → Delivered`) along with date-stamped history notes.

### 7. Admin Dashboard (`/admin`)
- Only users with `role: 'admin'` can open `/admin` or call `/api/admin/*` and write routes. The Admin Dashboard provides 3 tabs: **Overview** (counts, total order value, low-stock alerts `<= 10`, recent orders via `GET /api/admin/stats`), **Products** (add/edit/delete products and `+1/-1` quick stock adjustment), and **Orders** (filter orders, update delivery stages, and separately mark COD cash collection from `Pending` to `Paid`).

---

## 10. Important Code Explained

Here are 6 short, real code snippets directly from EcoBasket so you can explain actual files confidently in your viva.

### 1. React Component Action (`frontend/src/components/ProductCard.jsx`)
```javascript
const handleAdd = async () => {
  setAdding(true);
  try {
    await addToCart(product, 1);
    showToast('success', `${product.name} added to cart.`);
  } catch (err) {
    showToast('error', err.response?.data?.message || err.message || 'Could not add item.');
  } finally {
    setAdding(false);
  }
};
```
**Simple Meaning:** Turns on loading (`setAdding(true)`), adds 1 unit to cart (browser or MongoDB), shows a green popup if it succeeds or red popup if out of stock, and re-enables the button in `finally`.

### 2. Connecting Frontend & Sending Login Tokens (`frontend/src/services/api.js`)
```javascript
const API_BASE_URL = rawApiUrl || 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecobasket_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```
**Simple Meaning:** Points Axios at `VITE_API_URL` (Render when deployed, localhost during study), and automatically clips the user's saved JWT pass onto every request before it leaves the browser.

### 3. Checking Passwords Safely at Login (`backend/controllers/authController.js`)
```javascript
const user = await User.findOne({ email: normalizedEmail }).select('+password');
if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
const isPasswordMatch = await user.matchPassword(password);
if (!isPasswordMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
const token = generateToken(user);
```
**Simple Meaning:** Finds the user and pulls in their scrambled password hash (`select('+password')`), compares it safely using `bcrypt`, and gives a fresh JWT pass if they match.

### 4. Checking Stock Before Adding to Cart (`backend/controllers/cartController.js`)
```javascript
const product = await Product.findById(productId);
const user = await User.findById(req.user._id);
const existingIndex = user.cart.findIndex((item) => item.product.toString() === productId);
const nextQuantity = existingIndex > -1 ? user.cart[existingIndex].quantity + qty : qty;
if (nextQuantity > product.stock) {
  return res.status(400).json({ success: false, message: `Only ${product.stock} left in stock.` });
}
```
**Simple Meaning:** Confirms the product exists, checks if it is already in the user's cart, calculates the new total quantity, and blocks the request if the customer tries to buy more units than exist in stock.

### 5. Computing Server-Side COD Totals (`backend/controllers/orderController.js`)
```javascript
subtotal = Number(subtotal.toFixed(2));
const shippingCost = subtotal >= 999 ? 0 : 49;
const totalAmount = Number((subtotal + shippingCost).toFixed(2));
const order = await Order.create({ orderId: generateOrderId(), user: req.user._id, items: orderItems, shippingAddress, paymentMethod: 'COD', paymentStatus: 'Pending', subtotal, shippingCost, totalAmount, status: 'Placed' });
```
**Simple Meaning:** Calculates the real subtotal from MongoDB prices, sets shipping to `₹0` for orders `₹999` or more (`₹49` otherwise), and saves the official COD order with initial status `'Placed'`.

### 6. MongoDB Model Hook (`backend/models/Product.js`)
```javascript
productSchema.pre('save', function computeEcoScore() {
  const scores = calculateEcoScore({
    materialScore: this.materialScore, reusabilityScore: this.reusabilityScore,
    packagingScore: this.packagingScore, lifecycleScore: this.lifecycleScore,
  });
  this.ecoScore = scores.ecoScore;
});
```
**Simple Meaning:** Before any product is saved in MongoDB, Mongoose automatically clamps all 4 sustainability pillars and sums them into `ecoScore` (`0–100`).

---

## 11. Deployment and Testing

Once EcoBasket worked on our local laptop (`localhost`), we published it live on the internet using four free cloud services working together:

| Service | Simple Role in Deployment | How It Helps EcoBasket |
|---|---|---|
| **GitHub** | Online code folder and version history (`Muhammad-Nuaym/EcoBasket-Compact`). | Stores our source code safely (excluding `.env` secrets) and connects directly to Vercel and Render so new commits trigger updates. |
| **Vercel** | Cloud host built especially for fast static React websites (`ecobaskets.vercel.app`). | Runs `vite build` to turn React JSX into optimized HTML/CSS/JS inside `frontend/dist/`. Also uses `frontend/vercel.json` so refreshing `/shop` or `/orders/123` never gives a 404 page error. |
| **Render** | Cloud server host that runs continuously active Node.js backend apps (`ecobasket-backend.onrender.com`). | Runs `npm start` (`node server.js`), keeps `JWT_SECRET` and `MONGO_URI` hidden on the server, and sets `CLIENT_URL` so CORS allows requests from Vercel. |
| **MongoDB Atlas** | Managed cloud database hosting service. | Stores our 3 live collections (`users`, `products`, `orders`) in the cloud so customer accounts and orders never disappear when Render restarts. |

### How Frontend Connects to Live Backend
During Vercel's build step, Vercel injects an environment variable called **`VITE_API_URL`** set to **`https://ecobasket-backend.onrender.com/api`**. `frontend/src/services/api.js` bakes this URL into the compiled JavaScript bundle. Every browser request goes straight from the user's browser → Render → MongoDB Atlas. We can verify the backend and database anytime by visiting `/api/health`, which reports `database: "connected"`.

### Testing & Verification Performed
1. **Backend Automated Tests (`npm test` using Node's built-in `node --test`):**
   - `backend/tests/deployment.test.js` (**3 tests**): Checks `/` and `/api/health`, verifies comma-separated `CLIENT_URL` CORS allow/block rules, and confirms unknown routes return clean `404` JSON without needing MongoDB.
   - `backend/tests/seed.test.js` (**1 test**): Uses safe mocks to verify our database seeder (`seedData.js`) never wipes existing store data (`deleteMany`) and skips duplicate products/users if run twice.
2. **Frontend Build & Code Quality Checks:**
   - `npm run build` (`vite build`) confirms zero syntax or bundling errors when producing the Vercel bundle.
   - `npm run lint` (`oxlint`) scans 30 frontend source files to verify clean React Hook rules with 0 errors.

---

## 12. Viva Questions and Answers

### 1. Project Introduction (5 Questions)

**Q1. What is EcoBasket in one simple sentence?**  
EcoBasket is a MERN-stack e-commerce web application (*"Shop Eco-Friendly. Live Sustainably."*) where Indian shoppers can browse, compare, and buy eco-friendly everyday products using transparent 100-point Eco Scores and Cash on Delivery (COD).

**Q2. What problem does EcoBasket solve for shoppers?**  
Many shopping sites show vague "green" labels without proof and make comparing products hard. EcoBasket solves this with a clear 4-pillar Eco Score out of 100, a side-by-side 2–4 product comparison table, and a hybrid cart that works both before and after login.

**Q3. Who are the different types of users in EcoBasket?**  
There are three users: **Guest visitors** (who browse, compare, and use a browser cart), **Registered Customers** (who keep persistent carts, place COD orders, and track deliveries), and **Admins** (who manage products, inventory stock, and orders from `/admin`).

**Q4. Does EcoBasket support UPI or Credit Card online payments?**  
No. EcoBasket currently supports **Cash on Delivery (COD)** only, which is enforced on both the Checkout page and the backend `createOrder` controller. Adding a payment gateway like Razorpay or Stripe is a good future improvement.

**Q5. How many product categories and starter items are in your store?**  
EcoBasket has **8 fixed eco-friendly categories** (such as Personal Care, Reusable Drinkware, Indoor Plants, and Organic Food) and **16 seeded starter products** (2 products in each category).

### 2. Technology Stack (6 Questions)

**Q6. What does MERN stand for, and why did you choose it?**  
MERN stands for **MongoDB, Express.js, React.js, and Node.js**. We chose it because the entire project—frontend, backend, and database documents—uses **JavaScript and JSON**, which makes learning faster and sharing data between layers much simpler.

**Q7. What is the difference between React and Node.js?**  
**React.js** runs in the user's browser to display buttons, product cards, and pages (`frontend/`). **Node.js** runs on the backend server (`backend/`) to handle security, API requests, and database communication.

**Q8. Why did you use Vite instead of older React tools?**  
Vite starts our local coding server almost instantly and bundles our React code cleanly into `frontend/dist/` using `vite build`, whereas older tools like Create React App are much slower and no longer maintained.

**Q9. Why did you use Axios instead of the browser's built-in `fetch()`?**  
Axios (`frontend/src/services/api.js`) lets us set the backend base URL once, converts responses to JSON automatically, catches server errors cleanly, and attaches the user's JWT login token on every request using an interceptor.

**Q10. What is the difference between a Library and a Framework in EcoBasket?**  
When using a library like **React** or **Axios**, our own code calls its helper functions whenever needed. With a framework like **Express.js**, the framework controls the request pipeline and runs our registered routes and middleware automatically.

**Q11. Why did you choose `bcryptjs` instead of storing passwords normally or using C++ `bcrypt`?**  
Storing plain passwords is very dangerous if data leaks. `bcryptjs` is pure JavaScript (so it installs easily on both Windows laptops and Linux Render servers without C++ build tools) and safely scrambles passwords before saving.

### 3. Frontend (6 Questions)

**Q12. How does your React frontend start when someone opens the website?**  
`frontend/index.html` loads `src/main.jsx`, which puts `<App />` inside `<div id="root">`. Then `App.jsx` sets up `BrowserRouter`, 4 shared Context providers, the `<Navbar />`, 15 page routes, and `<Footer />`.

**Q13. What is the difference between a Component and a Page in your project?**  
A **Component** (like `ProductCard.jsx` or `Navbar.jsx`) is a small reusable piece used on many screens. A **Page** (like `ShopPage.jsx` or `CartPage.jsx`) is a complete screen opened by a URL route like `/shop` or `/cart`.

**Q14. Explain Props vs. State with an example from EcoBasket.**  
**Props** are read-only inputs passed from a parent to a child component—like `ShopPage` passing `product={item}` into `<ProductCard />`. **State** (`useState`) is changeable local memory inside a component—like `adding` in `ProductCard.jsx` or `search` in `ShopPage.jsx`.

**Q15. What is Context API, and why is `<CartProvider>` placed inside `<AuthProvider>`?**  
Context API lets pages share global data (like login status and cart items) without passing props down manually. `<CartProvider>` sits inside `<AuthProvider>` because it needs to read `isAuthenticated` to know whether to save items in `localStorage` or MongoDB.

**Q16. How does `ShopPage.jsx` keep filters fast and shareable?**  
It uses `useSearchParams()` so filters like `/shop?category=Indoor+Plants` stay in the URL if you refresh. It also uses a **200 ms debounce timer** inside `useEffect` so typing quickly does not spam the backend on every single keystroke.

**Q17. What happens if a product image fails to load?**  
We built a `SafeImage.jsx` component that watches for image loading errors (`onError`) and automatically switches to a safe local fallback photo (`/images/cotton-tote.jpg`).

### 4. Backend (6 Questions)

**Q18. How does your frontend communicate with your backend?**  
Pages call helper functions inside `frontend/src/services/api.js` (such as `productAPI.getAll()`). Axios sends an HTTPS request to our Render backend URL (`VITE_API_URL`), and the backend sends back JSON data.

**Q19. What happens inside `backend/server.js` when the server starts?**  
It loads secrets from `.env`, enables CORS so Vercel is allowed to talk to Render, turns on JSON reading, mounts our 5 API route files (`/api/auth`, `/api/products`, `/api/cart`, `/api/orders`, `/api/admin`), checks `JWT_SECRET`, and connects to MongoDB Atlas.

**Q20. Explain the difference between Routes, Controllers, Models, and Middleware.**  
A **Route** directs the URL (`cartRoutes.js`), **Middleware** acts as a guard checking login tokens (`protect`, `adminOnly`) or errors, a **Controller** runs the business steps (`addToCart`), and a **Model** validates and saves data in MongoDB (`User.js`).

**Q21. What happens on the backend when a logged-in customer clicks "Add to Cart"?**  
Axios sends `POST /api/cart` with `productId`, `quantity`, and the JWT header. `protect` verifies who the user is, then `cartController.addToCart` checks if the product is in stock, makes sure the new quantity does not exceed stock, saves `user.cart`, and returns the updated cart JSON.

**Q22. Why must `/categories` and `/compare` come BEFORE `/:id` inside `productRoutes.js`?**  
Express matches routes from top to bottom. If `/:id` came first, asking for `/api/products/categories` would make Express think `"categories"` is a MongoDB product ID, causing a `CastError`.

**Q23. How does `errorMiddleware.js` handle mistakes cleanly?**  
Instead of showing ugly server crashes, our 4-argument `errorHandler` turns bad MongoDB IDs into clean `404` JSON, duplicate emails into `400` messages, and hides sensitive code line numbers (`stack`) when running live in production.

### 5. Database (5 Questions)

**Q24. Why did you choose MongoDB instead of MySQL for EcoBasket?**  
MongoDB stores data as flexible JSON-like documents. That lets EcoBasket store a user's `cart` list, a product's sustainability list, and an order's item snapshots cleanly inside one document without complex SQL joins.

**Q25. What is Mongoose, and why do we use it with MongoDB?**  
MongoDB itself is flexible and schemaless. **Mongoose** is an ODM helper library we use in `backend/models/` to enforce required fields, minimum prices (`>= 0`), allowed categories, and automatic hooks before saving.

**Q26. Name the 3 collections in EcoBasket's MongoDB Atlas database.**  
1) **`users`** (accounts and persistent carts), 2) **`products`** (item details, stock, and Eco Scores), and 3) **`orders`** (COD checkout receipts and status history).

**Q27. Why do you save product name and price again inside `Order.items`?**  
Because product prices or titles might be edited later by an Admin (or a product might be deleted). Storing a copy ("snapshot") inside `Order.items` guarantees the customer's old bill always stays accurate.

**Q28. What does `Product.js` do automatically before saving any product?**  
A Mongoose `pre('save')` hook calls `calculateEcoScore()`, which limits each of the 4 pillars to its maximum (`30, 30, 20, 20`) and sums them so `ecoScore` is always valid between `0` and `100`.

### 6. Main Features (6 Questions)

**Q29. How is the Eco Score calculated, and is it an official legal certificate?**  
It adds 4 pillar scores: Material (`0–30`), Reusability (`0–30`), Packaging (`0–20`), and Lifecycle (`0–20`), giving `0–100`. Grades run from `C` to `A+`. No—it is a project-defined educational rubric, not a third-party legal certification.

**Q30. How does EcoBasket handle the cart for guest users vs. logged-in users?**  
Guests have their cart stored in browser `localStorage` (`ecobasket_guest_cart`). Logged-in users store their cart inside `User.cart` in MongoDB. When a guest logs in, `CartContext` pushes their guest items into `/api/cart` and clears `localStorage`.

**Q31. Walk me through what happens when a user clicks "Place Order" on Checkout.**  
`CheckoutPage` validates the address and sends a `POST /api/orders` request with `paymentMethod: 'COD'`. On the backend, `createOrder` reads live prices and stock from MongoDB, adds `₹49` shipping if under `₹999`, creates an order like `ECO-2026-A3F9B2`, reduces product stock, clears the user's cart, and redirects to the tracking page.

**Q32. Why do you calculate shipping and order totals on the backend instead of trusting the frontend?**  
Someone could alter browser JavaScript values in DevTools to send `totalAmount: ₹1`. Recalculating prices and shipping (`>= ₹999 ? ₹0 : ₹49`) from MongoDB on the server stops price tampering completely.

**Q33. How does the Product Comparison feature work?**  
Users pick 2 to 4 items via `CompareContext`. On `/compare`, the frontend asks `GET /api/products/compare?ids=...`. The backend returns the items in exact selected order along with automatic **Top Eco Score** and **Best Value** highlights.

**Q34. What can an Admin do in `/admin` that a customer cannot?**  
On the 3-tab Admin Dashboard, admins see store analytics & low-stock (`<= 10`) alerts (`GET /api/admin/stats`), create/edit/delete products, adjust stock (`+1/-1`), update 5-step order status, and separately mark COD payment status from `Pending` to `Paid`.

### 7. Authentication & Security (5 Questions)

**Q35. Explain the difference between Authentication and Authorization in EcoBasket.**  
**Authentication** checks *who you are* (`loginUser` and the `protect` JWT check). **Authorization** checks *what you are allowed to do* (`adminOnly` checking `role === 'admin'`, and `getOrderById` ensuring customers only see their own orders).

**Q36. How does JWT (JSON Web Token) authentication work in EcoBasket?**  
When you log in, `authController` creates a signed token containing `{ id, role }` using our secret key (`JWT_SECRET`). React stores it in `localStorage`, and Axios sends it in `Authorization: Bearer <token>` on requests so `protect` knows who you are.

**Q37. How do you stop a user from sneaking in as an Admin?**  
Two ways: `registerUser` always hardcodes `role: 'customer'` regardless of what the browser sends, and every admin backend route runs `protect` + `adminOnly` middleware (`403` error) rather than relying only on React `ProtectedRoute`.

**Q38. Why does `User.js` check `this.isModified('password')` before hashing?**  
Because `user.save()` also runs whenever a customer updates their shopping cart. Checking `isModified('password')` ensures we only hash real new passwords and never accidentally scramble an already-hashed password twice.

**Q39. Why does `loginUser` return the exact same error message for wrong emails and wrong passwords?**  
Returning `"Invalid email or password."` in both cases prevents strangers from testing emails to discover which people have accounts on EcoBasket.

### 8. Deployment & Testing (5 Questions)

**Q40. Why do we use Vercel for the frontend and Render for the backend?**  
Vercel is built to serve static React builds (`frontend/dist/`) very fast globally. Render runs an active Node.js/Express server that executes our API logic and keeps private keys (`MONGO_URI`, `JWT_SECRET`) safe on the server.

**Q41. What is CORS, and why did you configure `CLIENT_URL` on Render?**  
CORS is a browser security rule that blocks websites from calling APIs on different domains unless allowed. Setting `CLIENT_URL` in Render tells `backend/server.js` to allow requests coming from `https://ecobaskets.vercel.app`.

**Q42. What happens if `VITE_API_URL` is forgotten in Vercel?**  
Because `frontend/src/services/api.js` falls back to `http://localhost:5000/api` when `VITE_API_URL` is empty, the live website would try to contact the user's own laptop instead of Render, causing product loading and login to fail!

**Q43. Why does the `frontend/` folder include a `vercel.json` file?**  
React handles pages like `/shop` or `/orders/123` inside the browser (SPA routing). `vercel.json` tells Vercel to always serve `index.html` on any URL path so refreshing `/shop` does not cause a Vercel `404 Not Found` error.

**Q44. What automated tests and checks exist in your repository?**  
Running `npm test` in `backend/` executes 4 `node --test` checks (`deployment.test.js` tests `/` health, CORS rules, and 404 JSON; `seed.test.js` checks safe seeding without wiping data). In `frontend/`, `npm run build` and `npm run lint` (`oxlint`) verify a clean build and 0 lint errors.

---

## 13. Quick Revision

### 1. Important Terms in One Line (`Term → Simple Meaning → EcoBasket Example`)

| Term | Simple Meaning | EcoBasket Example |
|---|---|---|
| **MERN** | MongoDB, Express, React, Node.js stack. | Entire EcoBasket app written in JavaScript. |
| **API / REST API** | Bridge letting frontend and backend trade JSON data. | `GET /api/products` loads the Shop catalogue. |
| **JSON** | Simple key-value text format for data exchange. | `{ "success": true, "count": 16 }`. |
| **CRUD** | Create, Read, Update, Delete data operations. | Admin adding, viewing, editing, or deleting products. |
| **Component** | Reusable UI building block in React. | `ProductCard.jsx` renders every product tile. |
| **Props & State** | Read-only parent inputs vs. changeable local memory. | `product` prop vs. `adding` state in `ProductCard`. |
| **Context API** | Shared React memory without prop passing. | `AuthContext` & `CartContext` used across all pages. |
| **Middleware** | Express checkpoint running before a controller. | `protect` verifies login; `adminOnly` checks admin role. |
| **Route & Controller** | URL matcher vs. function running business logic. | `orderRoutes.js` forwards `POST /` to `createOrder`. |
| **Schema / Collection / Document** | Rule blueprint / table / individual database record. | `Product.js` schema → `products` collection → Cotton Tote document. |
| **JWT & Hashing** | Signed login pass token & one-way scrambled password. | `ecobasket_token` in browser & `bcryptjs` hash in `User`. |
| **CORS** | Security rule controlling which websites can call the API. | Render allows `https://ecobaskets.vercel.app`. |

### 2. Tech Stack & Core Folder Cheat Sheet
- **Stack Summary:** **MongoDB Atlas** (Cloud DB) + **Express.js & Node.js** (Backend REST API) + **React.js, Vite & React Router** (Frontend SPA) + **Axios, Mongoose, JWT & bcryptjs** (HTTP, Schema, Security).
- `frontend/src/pages/` & `components/` & `context/` → All web screens, reusable tiles (`ProductCard`, `Navbar`, `ProtectedRoute`), and shared state (`Auth`, `Cart`, `Compare`, `Toast`).
- `frontend/src/services/api.js` → Axios setup attaching `VITE_API_URL` and the `Authorization: Bearer` JWT header.
- `backend/server.js` & `config/db.js` → Starts Express, enables CORS (`CLIENT_URL`), handles errors, and connects MongoDB Atlas.
- `backend/routes/`, `controllers/`, `models/`, `middleware/` → Maps API URLs, runs stock/COD logic, enforces Mongoose schemas, and checks JWT/admin rules.

### 3. Main Features Checklist
- **8 Categories / 16 Products** with Search, Filters, Sort & `₹` INR Pricing (`₹999+` Free Shipping, else `₹49`).
- **100-Point 4-Pillar Eco Score** (educational rubric: `Material 30 + Reusability 30 + Packaging 20 + Lifecycle 20`) + **2–4 Product Compare**.
- **Hybrid Cart** (`localStorage` for guests → auto-merges into MongoDB `User.cart` on login) + **Cash on Delivery Checkout**.
- **5-Step Order Tracking** and a **3-Tab Admin Dashboard**.

> ### 1-Minute Spoken Viva Pitch (Read This Aloud!)
> *"Good morning Sir/Ma'am. My project is **EcoBasket – Sustainable E-Commerce Platform**, built using the **MERN stack**: MongoDB Atlas, Express.js, React.js, and Node.js. It solves two everyday shopping problems: unclear 'green' claims and difficulty comparing eco-friendly products. Every product in EcoBasket is evaluated using our project's **100-point 4-pillar Eco Score**—covering Material, Reusability, Packaging, and Lifecycle—and customers can compare up to 4 products side by side. On the frontend, built with React and Vite, we use Context API for authentication, a hybrid guest-to-database shopping cart, and comparison state, communicating with the backend through Axios in `services/api.js`. On the backend, Express routes pass requests through JWT and admin security middleware into controllers that validate stock and compute Cash on Delivery totals on the server before saving into three MongoDB collections: Users, Products, and Orders. The live project is deployed on Vercel for the frontend, Render for the backend, and MongoDB Atlas for the database. Thank you!"*
