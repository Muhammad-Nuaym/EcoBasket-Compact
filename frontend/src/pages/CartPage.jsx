// Import useState to display any quantity-update or stock errors right above the cart items.
import { useState } from 'react';
// Import Link and useNavigate to route to product details, shop, login, or checkout.
import { Link, useNavigate } from 'react-router-dom';
// Import cart and shipping icons.
import { Trash2, ShoppingBag, ArrowRight, Plus, Minus, Truck } from 'lucide-react';
// Import CartContext and AuthContext hooks.
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
// Import currency formatting and EcoBasket's shipping rule constants/helpers.
import { formatINR, FREE_SHIPPING_THRESHOLD, getShippingCost } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * CartPage component (`/cart`):
 * Displays items currently in CartContext (guest localStorage or MongoDB), allows changing quantities
 * or removing items, shows progress toward ₹999 free shipping, and starts checkout.
 */
const CartPage = () => {
  const { cart, cartLoading, updateQuantity, removeItem, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  // Calculate shipping cost and order total matching the backend rule in orderController.js.
  const subtotal = Number(cart.subtotal || 0);
  const shippingCost = getShippingCost(subtotal);
  const total = Number((subtotal + shippingCost).toFixed(2));
  // Percentage (0–100) for the free-shipping progress bar.
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  /**
   * Calls CartContext.updateQuantity and catches stock-limit or API errors to show above the cart.
   */
  const handleQtyChange = async (productId, nextQty) => {
    setError('');
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not update quantity.');
    }
  };

  /**
   * Proceeds to /checkout if logged in, or sends guests to /login with state so they return to /checkout afterward.
   */
  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  // Show a loading message while CartContext fetches a signed-in user's cart from MongoDB.
  if (cartLoading) {
    return (
      <div className="container page-section">
        <p style={{ color: 'var(--color-muted)' }}>Loading your cart...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header Band with Clear Cart action when items are present */}
      <section className="page-band-header band-sage">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">Your Sustainable Cart</h1>
            <p className="page-band-subtitle">
              {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} ready for plastic-free kraft dispatch.
            </p>
          </div>

          {cart.items.length > 0 && (
            <button type="button" className="btn btn-danger btn-sm btn-pill" onClick={clearCart}>
              <Trash2 size={14} /> Clear Cart
            </button>
          )}
        </div>
      </section>

      <div className="container page-section">

      {error && <div className="alert alert-error">{error}</div>}

      {/* Empty Cart vs. 2-column Cart Items + Order Summary */}
      {cart.items.length === 0 ? (
        <div className="card" style={{ padding: '3.25rem 1.5rem', textAlign: 'center' }}>
          <ShoppingBag size={46} color="var(--color-sage)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '0.5rem' }}>Your EcoBasket cart is empty</h2>
          <p style={{ color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
            Explore our collection of reusable, organic, and recycled everyday essentials.
          </p>
          <Link to="/shop" className="btn btn-primary btn-pill">
            Start Shopping <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="checkout-two-col">
          {/* Left Column: Cart Item Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cart.items.map(({ product, quantity, lineTotal }) => (
              <div
                key={product._id}
                className="card"
                style={{
                  padding: '1.1rem',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <Link to={`/products/${product._id}`}>
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: '92px',
                      height: '92px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-cream)',
                    }}
                  />
                </Link>

                <div style={{ flex: 1, minWidth: '185px' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--color-sage-text)', fontWeight: 700, textTransform: 'uppercase' }}>
                    {product.category}
                  </span>
                  <Link to={`/products/${product._id}`}>
                    <h3 style={{ fontSize: '1.02rem', marginBottom: '0.25rem' }}>{product.name}</h3>
                  </Link>
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span>{formatINR(product.price)} each</span>
                    <span className="eco-badge">Eco {product.ecoScore}/100</span>
                  </div>
                </div>

                {/* Quantity +/- controls */}
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '0.2rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-sm btn-pill"
                    style={{ backgroundColor: 'var(--color-cream)', padding: '0.35rem 0.55rem' }}
                    onClick={() => handleQtyChange(product._id, quantity - 1)}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-pill"
                    style={{ backgroundColor: 'var(--color-cream)', padding: '0.35rem 0.55rem' }}
                    onClick={() => handleQtyChange(product._id, quantity + 1)}
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Line total + Remove button */}
                <div style={{ minWidth: '90px', textAlign: 'right' }}>
                  <div className="tabular-nums" style={{ fontWeight: 800, color: 'var(--color-forest)', fontSize: '1.08rem' }}>
                    {formatINR(lineTotal)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-danger)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginTop: '0.25rem',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Sticky Order Summary Card */}
          <div className="card" style={{ padding: '1.6rem', position: 'sticky', top: '92px' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Order Summary</h2>

            {/* Free shipping progress meter */}
            <div
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-light-sage)',
                border: '1px solid var(--color-sage-border)',
                marginBottom: '1.15rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-forest)', marginBottom: '0.45rem' }}>
                <Truck size={15} />
                {subtotal >= FREE_SHIPPING_THRESHOLD
                  ? 'You unlocked FREE plastic-free shipping!'
                  : `Add ${formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for FREE shipping`}
              </div>
              <div style={{ height: '7px', backgroundColor: '#D6E5D2', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${freeShippingProgress}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-forest)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-muted)' }}>
                  Subtotal ({cart.itemCount} items)
                </span>
                <strong className="tabular-nums">{formatINR(subtotal)}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-muted)' }}>Plastic-Free Shipping</span>
                <strong className="tabular-nums" style={{ color: shippingCost === 0 ? 'var(--color-forest)' : 'inherit' }}>
                  {shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}
                </strong>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--color-border)',
                  paddingTop: '0.9rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.18rem',
                }}
              >
                <strong>Order Total</strong>
                <strong className="tabular-nums" style={{ color: 'var(--color-forest)' }}>{formatINR(total)}</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-pill"
              style={{ width: '100%' }}
              onClick={handleCheckout}
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
              <ArrowRight size={17} />
            </button>

            <Link
              to="/shop"
              className="btn btn-outline btn-pill"
              style={{ width: '100%', marginTop: '0.75rem' }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default CartPage;
