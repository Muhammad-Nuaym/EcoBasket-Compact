// Import useState to track form inputs, password visibility, errors, and submission state.
import { useState } from 'react';
// Import React Router hooks: useNavigate redirects after login; useLocation reads any `from` redirect target.
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  Eye,
  EyeOff,
  ShieldCheck,
  Leaf,
  Truck,
  Mail,
  Lock,
  User,
  Globe,
  Heart,
} from 'lucide-react';
// Import useAuth to call `login(email, password)` from AuthContext.
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import SafeImage from '../components/SafeImage';
import { SectionWaveDivider, BotanicalSprig, BotanicalWatermark } from '../components/SectionDecor';

/**
 * LoginPage component (`/login`):
 * Authenticates customers and administrators, persists the JWT via AuthContext,
 * provides quick-fill demo buttons for viva demonstration, and redirects to the intended destination.
 */
const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // If ProtectedRoute sent the user here from /checkout or /admin, return them there after login.
  const redirectTo = location.state?.from?.pathname || '/';

  // Controlled form state for email, password, password visibility toggle, error banner, and loading flag.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Submits login credentials to POST /api/auth/login via AuthContext.
   * Sends admin accounts straight to /admin unless they were trying to reach another specific page.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role === 'admin' && (redirectTo === '/' || redirectTo === '/orders')) {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Convenience helper filling the form with seeded demo credentials for quick testing/demonstration.
  const fillDemoCredentials = (demoEmail, demoPassword) => {
    setError('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="auth-page-canvas">
      <SafeImage
        src="/images/hero-slide-1.jpg"
        alt=""
        className="auth-side-photo"
        loading="eager"
      />
      <BotanicalSprig side="right" />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="auth-split-wrap">
          {/* Left Deep Forest Green Welcome Panel */}
          <div className="auth-visual-panel">
            <BotanicalWatermark className="eb-watermark-tr eb-watermark-light" />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ marginBottom: '2rem' }}>
                <BrandLogo variant="light" size="md" />
              </div>

              <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.75rem, 2.6vw, 2.2rem)', marginBottom: '0.9rem' }}>
                Welcome back to conscious living.
              </h2>
              <p style={{ color: '#D6E6D2', fontSize: '0.94rem', lineHeight: 1.65 }}>
                Sign in to sync your persistent shopping cart, place plastic-free orders, and track
                deliveries in real time.
              </p>
            </div>

            <div className="auth-feature-list">
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <Leaf size={16} />
                </span>
                <span>Compare sustainable products side-by-side</span>
              </div>
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <Truck size={16} />
                </span>
                <span>Track orders from Placed to Delivered</span>
              </div>
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <ShieldCheck size={16} />
                </span>
                <span>Transparent 100-point Eco Score rubric</span>
              </div>
            </div>
          </div>

          {/* Right White Sign In Panel */}
          <div className="auth-form-panel">
            <h1 style={{ fontSize: '1.9rem', color: 'var(--color-deep-green)', marginBottom: '0.35rem' }}>
              Sign In
            </h1>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
              Enter your EcoBasket account credentials below.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  <Mail size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Email Address</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-password">
                  <Lock size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Password</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    style={{ paddingRight: '2.6rem' }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-pill"
                style={{ width: '100%', marginTop: '0.45rem' }}
                disabled={loading}
              >
                <LogIn size={18} aria-hidden="true" />
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            {/* Demo Accounts (Seed Data) */}
            <div className="auth-demo-box">
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: '0.65rem',
                  textAlign: 'center',
                  color: 'var(--color-deep-green)',
                }}
              >
                Demo Account (Seed Data)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm btn-pill"
                  onClick={() => fillDemoCredentials('customer@ecobasket.com', 'CustomerPassword123')}
                >
                  <User size={14} aria-hidden="true" /> Customer Demo
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm btn-pill"
                  onClick={() => fillDemoCredentials('admin@ecobasket.com', 'AdminPassword123')}
                >
                  <User size={14} aria-hidden="true" /> Admin Demo
                </button>
              </div>
            </div>

            <p style={{ textAlign: 'center', marginTop: '1.35rem', fontSize: '0.9rem', color: 'var(--color-muted)' }}>
              New to EcoBasket?{' '}
              <Link to="/register" style={{ color: 'var(--color-forest)', fontWeight: 700 }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Curved Light Sage Bottom Benefits Strip */}
      <section className="auth-benefits-strip" aria-label="EcoBasket benefits">
        <SectionWaveDivider fill="#F8F6EF" variant="arch" />
        <BotanicalSprig side="left" />
        <BotanicalSprig side="right" />

        <div className="container">
          <div className="auth-benefits-grid">
            <div className="auth-benefit-cell">
              <Leaf size={20} color="var(--color-forest)" aria-hidden="true" />
              <span>Sustainable Choices</span>
            </div>
            <div className="auth-benefit-cell">
              <Globe size={20} color="var(--color-forest)" aria-hidden="true" />
              <span>Greener Planet</span>
            </div>
            <div className="auth-benefit-cell">
              <Heart size={20} color="var(--color-forest)" aria-hidden="true" />
              <span>Better Tomorrow</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
