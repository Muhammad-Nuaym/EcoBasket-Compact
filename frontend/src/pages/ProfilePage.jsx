// Import Link for quick navigation to Orders, Cart, and Admin Dashboard.
import { Link } from 'react-router-dom';
import { User, Mail, Shield, Package, ShoppingCart, ShieldCheck, LogOut } from 'lucide-react';
// Import useAuth to display the signed-in user's details and handle logout.
import { useAuth } from '../context/AuthContext';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * ProfilePage component (`/profile`, protected route):
 * Displays the authenticated user's name, email, role badge, and action links.
 */
const ProfilePage = () => {
  const { user, isAdmin, logout } = useAuth();

  // Extract up to two uppercase initials (e.g., "Maya Nair" -> "MN") for the circular avatar badge.
  const initials = (user?.name || 'E')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div>
      <section className="page-band-header band-sage">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">Customer Profile</h1>
            <p className="page-band-subtitle">
              Manage your EcoBasket account details, orders, and shopping cart.
            </p>
          </div>
        </div>
      </section>

      <div className="container page-section">
        <div className="card" style={{ maxWidth: '680px', margin: '0 auto', padding: '2.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-forest)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.35rem',
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div>
            <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>{user?.name}</h1>
            <span className="eco-badge" style={{ textTransform: 'capitalize' }}>
              {user?.role} Account
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gap: '0.9rem',
            marginBottom: '1.75rem',
            fontSize: '0.95rem',
            padding: '1.25rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-cream)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <User size={17} color="var(--color-forest)" />
            <span><strong>Full Name:</strong> {user?.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Mail size={17} color="var(--color-forest)" />
            <span><strong>Email:</strong> {user?.email}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Shield size={17} color="var(--color-forest)" />
            <span>
              <strong>Access Role:</strong>{' '}
              <span style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </span>
          </div>
        </div>

        {/* Account quick-action buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/orders" className="btn btn-primary btn-pill">
            <Package size={16} /> View My Orders
          </Link>
          <Link to="/cart" className="btn btn-secondary btn-pill">
            <ShoppingCart size={16} /> Go to Cart
          </Link>
          {isAdmin && (
            <Link to="/admin" className="btn btn-outline btn-pill">
              <ShieldCheck size={16} /> Admin Dashboard
            </Link>
          )}
          <button type="button" className="btn btn-danger btn-pill" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ProfilePage;
