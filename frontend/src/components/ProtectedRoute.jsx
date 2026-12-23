/*
  Route guard that protects logged-in and admin-only pages in React Router.

  | Package / Hook | Purpose |
  | Navigate       | Redirects unauthenticated visitors to `/login`. |
  | useLocation    | Remembers the requested URL so login can return to it. |
  | useAuth        | Reads login status, admin role, and session loading state. |
*/
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Blocks guests (and non-admins when adminOnly is true) from viewing protected pages.
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  // Wait while AuthContext verifies any saved JWT token.
  if (loading) {
    return (
      <div className="container page-section" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--color-charcoal-muted)' }}>Verifying session...</p>
      </div>
    );
  }

  // Redirect signed-out visitors to /login and remember where they wanted to go.
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Show an access-denied message if a customer opens an admin-only route.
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

  return children;
};

export default ProtectedRoute;
