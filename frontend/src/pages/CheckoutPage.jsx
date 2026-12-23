/*
  Checkout page for collecting delivery details and placing Cash on Delivery orders.

  | Package / Hook | Purpose |
  | useState       | Stores address inputs, validation errors, and submit state. |
  | useNavigate    | Redirects to the order confirmation page after placing an order. |
  | useCart        | Reads cart items and refreshes the empty cart after checkout. |
  | useAuth        | Pre-fills the customer's name and email in the form. |
  | orderAPI       | Sends `POST /api/orders` to create the order in MongoDB. |
  | currency utils | Formats prices in INR and computes shipping cost. |
*/
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  MapPin,
  Banknote,
  Truck,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderAPI } from '../services/api';
import { formatINR, FREE_SHIPPING_THRESHOLD, getShippingCost } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import { BotanicalSprig } from '../components/SectionDecor';

const CheckoutPage = () => {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Pre-fill delivery contact info from the logged-in user profile.
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    houseNumber: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Calculate display totals matching the server-side rule in orderController.js.
  const subtotal = Number(cart.subtotal || 0);
  const shippingCost = getShippingCost(subtotal);
  const totalAmount = Number((subtotal + shippingCost).toFixed(2));

  // Update whichever shippingAddress field matches the input's name attribute.
  const handleChange = (e) => {
    setShippingAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Validate delivery inputs and return an error message if anything is invalid.
  const validateForm = () => {
    if (!shippingAddress.fullName.trim() || shippingAddress.fullName.trim().length < 2) {
      return 'Please enter a valid customer name.';
    }
    if (!/^\S+@\S+\.\S+$/.test(shippingAddress.email.trim())) {
      return 'Please enter a valid email address.';
    }
    const digits = shippingAddress.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return 'Please enter a valid phone number.';
    }
    if (!shippingAddress.houseNumber.trim()) {
      return 'Please enter your house or flat number.';
    }
    if (!shippingAddress.addressLine.trim()) {
      return 'Please enter your street address.';
    }
    if (!shippingAddress.city.trim() || !shippingAddress.state.trim()) {
      return 'Please enter both city and state.';
    }
    if (!shippingAddress.postalCode.trim() || shippingAddress.postalCode.trim().length < 4) {
      return 'Please enter a valid postal code.';
    }
    return '';
  };

  // Submit the COD order, sync the cleared cart, and redirect to the confirmation screen.
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (cart.items.length === 0) {
      setError('Your cart is empty. Add products before placing an order.');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await orderAPI.create({
        shippingAddress,
        paymentMethod: 'COD',
      });

      const createdOrder = res.data.data;
      // Refresh cart state because the backend empties User.cart on order creation.
      await refreshCart();
      showToast('success', `Order ${createdOrder.orderId} placed with Cash on Delivery!`);
      navigate(`/orders/${createdOrder._id}?confirmed=true`);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Unable to place order. Please review your delivery details.';
      setError(msg);
      showToast('error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Show an empty-state prompt if there are no items to check out.
  if (cart.items.length === 0) {
    return (
      <div className="container page-section">
        <div className="card" style={{ padding: '2.75rem', textAlign: 'center', maxWidth: '520px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '0.6rem' }}>No Items to Checkout</h2>
          <p style={{ color: 'var(--color-muted)', marginBottom: '1.25rem' }}>
            Your EcoBasket shopping cart is currently empty.
          </p>
          <Link to="/shop" className="btn btn-primary btn-pill">
            Browse Sustainable Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Checkout Header Band */}
      <section className="page-band-header band-beige">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <Link to="/cart" className="btn btn-outline btn-sm btn-pill" style={{ marginBottom: '0.85rem' }}>
              <ArrowLeft size={14} /> Back to Cart
            </Link>
            <h1 className="page-band-title">Checkout &amp; Cash on Delivery</h1>
            <p className="page-band-subtitle">
              Enter your delivery details and review your sustainable order. Pay in cash when your parcel arrives.
            </p>
          </div>
        </div>
      </section>

      <div className="container page-section">

      {error && <div className="alert alert-error">{error}</div>}

      {/* noValidate disables browser tooltip popups so our custom validateForm() error banner displays consistently. */}
      <form
        onSubmit={handlePlaceOrder}
        noValidate
        className="checkout-two-col"
      >
        {/* Left Column: Delivery Information + COD Payment Method */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Section 1: Delivery Information */}
          <div className="card" style={{ padding: '1.65rem' }}>
            <h2 style={{ fontSize: '1.18rem', marginBottom: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="var(--color-forest)" /> 1. Delivery Information
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="fullName">Customer Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  className="form-input"
                  placeholder="Full name"
                  value={shippingAddress.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">Email Address *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={shippingAddress.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="phone">Phone Number *</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  placeholder="+91 98765 43210"
                  value={shippingAddress.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="houseNumber">House / Flat Number *</label>
                <input
                  id="houseNumber"
                  name="houseNumber"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Flat 302, Green Heights"
                  value={shippingAddress.houseNumber}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="addressLine">Street Address *</label>
              <input
                id="addressLine"
                name="addressLine"
                type="text"
                className="form-input"
                placeholder="Street, Main Road, Locality"
                value={shippingAddress.addressLine}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="city">City *</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  className="form-input"
                  placeholder="Bengaluru"
                  value={shippingAddress.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="state">State *</label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  className="form-input"
                  placeholder="Karnataka"
                  value={shippingAddress.state}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="postalCode">Postal Code *</label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  className="form-input"
                  placeholder="560038"
                  value={shippingAddress.postalCode}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="country">Country</label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  className="form-input"
                  value={shippingAddress.country}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Payment Method (Cash on Delivery Only) */}
          <div className="card" style={{ padding: '1.65rem' }}>
            <h2 style={{ fontSize: '1.18rem', marginBottom: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Banknote size={19} color="var(--color-forest)" /> 2. Payment Method
            </h2>

            <div
              role="radio"
              aria-checked="true"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '1.15rem 1.2rem',
                borderRadius: 'var(--radius-md)',
                border: '2px solid var(--color-forest)',
                backgroundColor: 'var(--color-light-sage)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    backgroundColor: 'var(--color-forest)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Banknote size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--color-charcoal)' }}>
                    Cash on Delivery (COD)
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#465047', marginTop: '0.25rem' }}>
                    Pay securely in cash when your order is delivered to your doorstep.
                  </p>
                </div>
              </div>

              <span
                className="eco-badge"
                style={{
                  backgroundColor: 'var(--color-forest)',
                  color: '#FFFFFF',
                  borderColor: 'var(--color-forest)',
                  flexShrink: 0,
                }}
              >
                <Check size={12} /> Selected
              </span>
            </div>

            <div
              style={{
                marginTop: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.82rem',
                color: 'var(--color-muted)',
              }}
            >
              <ShieldCheck size={15} color="var(--color-forest)" />
              <span>Cash on Delivery is the only payment method supported on EcoBasket.</span>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Order Summary + Place Order Button */}
        <div className="card" style={{ padding: '1.65rem', position: 'sticky', top: '92px' }}>
          <h2 style={{ fontSize: '1.22rem', marginBottom: '1.1rem' }}>Order Summary</h2>

          <div style={{ display: 'grid', gap: '0.9rem', marginBottom: '1.25rem' }}>
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  fontSize: '0.91rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 700 }}>{product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                      {formatINR(product.price)} &times; {quantity}
                    </div>
                  </div>
                </div>
                <strong className="tabular-nums" style={{ color: 'var(--color-charcoal)' }}>
                  {formatINR(lineTotal)}
                </strong>
              </div>
            ))}
          </div>

          {/* Free Shipping Notice */}
          <div
            style={{
              padding: '0.75rem 0.9rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-light-sage)',
              border: '1px solid var(--color-sage-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.83rem',
              fontWeight: 600,
              color: 'var(--color-forest)',
              marginBottom: '1.1rem',
            }}
          >
            <Truck size={15} />
            {shippingCost === 0
              ? 'Free plastic-free shipping applied (Order ₹999+)'
              : `Add ${formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping`}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--color-border)',
              paddingTop: '1rem',
              display: 'grid',
              gap: '0.6rem',
              fontSize: '0.94rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>Subtotal</span>
              <strong className="tabular-nums">{formatINR(subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>Shipping Charges</span>
              <strong className="tabular-nums" style={{ color: shippingCost === 0 ? 'var(--color-forest)' : 'inherit' }}>
                {shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--color-muted)' }}>Payment Method</span>
              <strong>Cash on Delivery (COD)</strong>
            </div>
            <div
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: '0.85rem',
                marginTop: '0.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.2rem',
              }}
            >
              <strong>Final Total</strong>
              <strong className="tabular-nums" style={{ color: 'var(--color-forest)' }}>{formatINR(totalAmount)}</strong>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-pill"
            style={{ width: '100%', marginTop: '1.35rem' }}
            disabled={submitting}
          >
            <CheckCircle2 size={18} />
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
