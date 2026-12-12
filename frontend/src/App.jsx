// Import React Router components to enable client-side navigation between pages without full browser reloads.
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// Import our four shared Context Providers so login, cart, comparison, and toast state are available everywhere.
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CompareProvider } from './context/CompareContext';
import { ToastProvider } from './context/ToastContext';
// Import layout chrome (Navbar and Footer) and the ProtectedRoute guard component.
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Import every page screen rendered by the routes below.
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ComparePage from './pages/ComparePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AboutPage from './pages/AboutPage';
import InfoPage from './pages/InfoPage';

// Static content passed as props to InfoPage for the /privacy route, keeping JSX clean and data-driven.
const PRIVACY_SECTIONS = [
  {
    heading: 'Account & Cart Data',
    body: 'EcoBasket stores your name, email, hashed password (via bcryptjs), shopping cart, and order details in MongoDB solely to provide storefront, checkout, and order tracking functionality.',
  },
  {
    heading: 'Newsletter Subscriptions',
    body: 'Email addresses submitted through the newsletter form are stored in the Subscribers collection and are never shared with external third-party brokers.',
  },
  {
    heading: 'Cash on Delivery Notice',
    body: 'EcoBasket supports Cash on Delivery (COD) as its payment method. No online card, UPI, or bank credentials are collected on this storefront.',
  },
];

// Static content passed as props to InfoPage for the /terms route.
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

/**
 * Root App component:
 * 1. Wraps the application in BrowserRouter so URL changes update React views.
 * 2. Nests Context Providers in dependency order (CartProvider sits inside AuthProvider because cart loading reads `isAuthenticated`).
 * 3. Renders the persistent Navbar, the active page inside <main>, and the persistent Footer.
 */
function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <CompareProvider>
              {/* Full-height flex column keeps the Footer pushed to the bottom even on short pages. */}
              <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                <Navbar />
                <main style={{ flex: 1 }}>
                  <Routes>
                    {/* Public routes accessible to all visitors without signing in. */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    {/* `:id` is a dynamic URL parameter read by ProductDetailsPage using useParams(). */}
                    <Route path="/products/:id" element={<ProductDetailsPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/compare" element={<ComparePage />} />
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

                    {/* Customer-protected routes: ProtectedRoute redirects unauthenticated users to /login. */}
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
                    {/* Admin-only route: `adminOnly` ensures customers cannot open AdminDashboardPage. */}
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
            </CompareProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
