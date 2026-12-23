/*
  Root component connecting routing, global context providers, and page layouts.

  | Package / Module                  | Purpose |
  | BrowserRouter, Routes, Route      | Enables client-side navigation between pages. |
  | ToastProvider                     | Shares temporary success and error popup messages. |
  | AuthProvider                      | Shares login state, user info, and admin role checks. |
  | CartProvider                      | Shares cart items and actions across pages. |
  | Navbar, Footer                    | Persistent header and footer shown on every page. |
  | ProtectedRoute                    | Blocks guests or non-admins from restricted pages. |
*/
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';
import InfoPage from './pages/InfoPage';

// Content passed as props to the reusable InfoPage for /privacy.
const PRIVACY_SECTIONS = [
  {
    heading: 'Account & Cart Data',
    body: 'EcoBasket stores your name, email, hashed password (via bcryptjs), shopping cart, and order details in MongoDB solely to provide storefront, checkout, and order tracking functionality.',
  },
  {
    heading: 'Cash on Delivery Notice',
    body: 'EcoBasket supports Cash on Delivery (COD) as its payment method. No online card, UPI, or bank credentials are collected on this storefront.',
  },
];

// Content passed as props to the reusable InfoPage for /terms.
const TERMS_SECTIONS = [
  {
    heading: 'Cash on Delivery & Pricing',
    body: 'All orders placed on EcoBasket use Cash on Delivery (COD). Payment status remains Pending until cash is collected upon delivery.',
  },
  {
    heading: 'Eco Score Transparency',
    body: 'Eco Scores (0–100) represent relative product assessments across material sustainability, reusability, packaging, and lifecycle attributes stored in the database.',
  },
  {
    heading: 'Administrator Access',
    body: 'Product creation, inventory modifications, and order fulfillment updates are restricted to authenticated administrator accounts.',
  },
];

// Wraps the app in the router and providers (CartProvider sits inside AuthProvider to read login state).
function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            {/* Full-height column keeps the footer at the bottom on short pages. */}
              <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                <Navbar />
                <main style={{ flex: 1 }}>
                  <Routes>
                    {/* Public routes available without signing in. */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    {/* Dynamic :id parameter read via useParams() on the product page. */}
                    <Route path="/products/:id" element={<ProductDetailsPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route
                      path="/privacy"
                      element={
                        <InfoPage
                          title="Privacy Policy"
                          subtitle="How EcoBasket handles account, cart, and order information."
                          sections={PRIVACY_SECTIONS}
                        />
                      }
                    />
                    <Route
                      path="/terms"
                      element={
                        <InfoPage
                          title="Terms & Conditions"
                          subtitle="Usage terms for the EcoBasket MERN sustainable storefront."
                          sections={TERMS_SECTIONS}
                        />
                      }
                    />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* Protected routes requiring a logged-in account. */}
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders"
                      element={
                        <ProtectedRoute>
                          <OrdersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders/:id"
                      element={
                        <ProtectedRoute>
                          <OrderDetailPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    {/* Admin-only route restricted to accounts with role === 'admin'. */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </main>
                <Footer />
              </div>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
