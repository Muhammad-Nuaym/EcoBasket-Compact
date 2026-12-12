// Import useState for form fields, show/hide password toggles, validation error, and loading state.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  EyeOff,
  CheckCircle2,
  User,
  Mail,
  Lock,
  Leaf,
  Globe,
  Heart,
} from 'lucide-react';
// Import useAuth to call `register(name, email, password)` from AuthContext.
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import SafeImage from '../components/SafeImage';
import { SectionWaveDivider, BotanicalSprig, BotanicalWatermark } from '../components/SectionDecor';

/**
 * RegisterPage component (`/register`):
 * Validates customer sign-up fields, creates a new customer account via POST /api/auth/register,
 * logs the customer in automatically (merging any guest cart via CartContext), and opens /shop.
 */
const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // Controlled form inputs and UI states.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Validates name length, password length (>= 6), and password confirmation locally
   * before sending the registration request to the backend.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/shop');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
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
          {/* Left Deep Forest Green Panel */}
          <div className="auth-visual-panel">
            <BotanicalWatermark className="eb-watermark-tr eb-watermark-light" />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ marginBottom: '2rem' }}>
                <BrandLogo variant="light" size="md" />
              </div>

              <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.75rem, 2.6vw, 2.2rem)', marginBottom: '0.9rem' }}>
                Start your plastic-free journey today.
              </h2>
              <p style={{ color: '#D6E6D2', fontSize: '0.94rem', lineHeight: 1.65 }}>
                Create a free customer account to save your cart across devices, place COD orders,
                and monitor your deliveries.
              </p>
            </div>

            <div className="auth-feature-list">
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <CheckCircle2 size={16} />
                </span>
                <span>Automatic guest cart merge on sign-up</span>
              </div>
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <CheckCircle2 size={16} />
                </span>
                <span>Full order history &amp; status tracking</span>
              </div>
              <div className="auth-feature-item">
                <span className="auth-feature-icon" aria-hidden="true">
                  <CheckCircle2 size={16} />
                </span>
                <span>Free plastic-free shipping on orders ₹999+</span>
              </div>
            </div>
          </div>

          {/* Right White Registration Form Panel */}
          <div className="auth-form-panel">
            <h1 style={{ fontSize: '1.85rem', color: 'var(--color-deep-green)', marginBottom: '0.35rem' }}>
              Create Your Account
            </h1>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-muted)', marginBottom: '1.45rem' }}>
              Join EcoBasket in less than a minute.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  <User size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Full Name</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className="form-input"
                  placeholder="Maya Nair"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  <Mail size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Email Address</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="maya@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  <Lock size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Password</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    style={{ paddingRight: '2.6rem' }}
                    placeholder="Minimum 6 characters"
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

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  <Lock size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>Confirm Password</span>
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="form-input"
                    style={{ paddingRight: '2.6rem' }}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-pill"
                style={{ width: '100%', marginTop: '0.45rem' }}
                disabled={loading}
              >
                <UserPlus size={18} aria-hidden="true" />
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.35rem', fontSize: '0.9rem', color: 'var(--color-muted)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--color-forest)', fontWeight: 700 }}>
                Sign in here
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

export default RegisterPage;
