# EcoBasket — Product Context

- **Product Name:** EcoBasket
- **Tagline:** Shop Eco-Friendly. Live Sustainably.
- **Purpose:** Full-stack MERN sustainable e-commerce platform offering plastic-free, reusable, organic, and recycled everyday essentials scored on a transparent 100-point Eco Score rubric.
- **Target Audience:** Eco-conscious Indian consumers comparing sustainable everyday goods, tracking plastic-free orders, and checking out via Cash on Delivery (COD) in INR (₹) with free shipping above ₹999.
- **Core Capabilities (MERN):**
  - 100-point 4-pillar Eco Score rubric (Material 30, Reusability 30, Packaging 20, Lifecycle 20)
  - Side-by-side Green Product Comparison (2 to 4 products)
  - Full Shop filtering (search, category, INR price range, Eco Score threshold, in-stock, sorting)
  - Persistent MongoDB Cart + Guest Cart merge upon login/registration
  - Cash on Delivery (COD) Checkout (`Placed` -> `Confirmed` -> `Processing` -> `Shipped` -> `Delivered`, independent `Pending`/`Paid` payment status)
  - Role-based Admin Portal for products, inventory, order status, and COD cash collection
  - MongoDB Newsletter subscription
- **Visual Authority:** Approved design references `frontend/src/design-references/home page layout.png` and `frontend/src/design-references/login page.png`.
- **Technology Constraints:** Pure JavaScript / JSX (`.js`, `.jsx`) and modular CSS — no TypeScript.
