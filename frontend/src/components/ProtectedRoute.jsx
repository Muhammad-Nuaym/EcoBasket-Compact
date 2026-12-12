// Import React Router guard tools: Navigate redirects users and useLocation records the page they tried to visit.
import { Navigate, useLocation } from 'react-router-dom';
// Import useAuth to read login status, admin role, and session verification loading state from AuthContext.
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute component: wraps private routes inside App.jsx to enforce frontend access control.
 * Props:
 * - children: the protected page component (e.g., <CheckoutPage /> or <AdminDashboardPage />).
 * - adminOnly (boolean, default false): when true, also blocks non-admin customers.
 * Note: Backend routes still enforce JWT and admin checks independently in authMiddleware.js.
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  // Capture the current URL so LoginPage can send the user back here right after signing in.
  const location = useLocation();

  // While AuthContext is verifying a saved token with /api/auth/profile, wait before redirecting.
  if (loading) {
    return (
      <div className="container page-section" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--color-charcoal-muted)' }}>Verifying session...</p>
      </div>
    );
  }

  // Redirect signed-out visitors to /login and pass `location` in router state so LoginPage knows where to return.
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If the route requires an admin and the logged-in user is a regular customer, show an access-denied card.
  if (adminOnly && !isAdmin) {
    return (
      <div className="container page-section">
        <div className="card" style={{ padding: '2rem', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>Admin Access Required</h2>
          <p style={{ color: 'var(--color-charcoal-muted)' }}>
            This section is restricted to EcoBasket administrator accounts.
          </p>
        </div>
      </div>
    );
  }

  // Both authentication and role checks passed, so render the protected page.
  return children;
};

export default ProtectedRoute;
