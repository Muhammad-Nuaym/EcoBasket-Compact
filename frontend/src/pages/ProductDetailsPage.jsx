// Import React hooks for loading product data on route parameter change.
import { useEffect, useState } from 'react';
// Import React Router hooks: useParams reads `:id` from `/products/:id`, Link and useNavigate handle navigation.
import { useParams, Link, useNavigate } from 'react-router-dom';
// Import product detail icons.
import {
  ArrowLeft,
  Star,
  ShoppingBag,
  Scale,
  Check,
  Leaf,
  Package,
  Recycle,
  Truck,
} from 'lucide-react';
// Import productAPI (GET /api/products/:id and GET /api/products?category=...).
import { productAPI } from '../services/api';
// Import Cart, Compare, and Toast context hooks.
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
// Import INR currency helper and reusable UI components.
import { formatINR } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import ProductCard from '../components/ProductCard';
import { SectionWaveDivider, BotanicalSprig } from '../components/SectionDecor';

/**
 * ProductDetailsPage component (`/products/:id`):
 * Displays full product photography, pricing, stock, quantity selector, sustainability specs,
 * 4-pillar Eco Score progress bars, and related products from the same category.
 */
const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();

  // Main product returned by GET /api/products/:id.
  const [product, setProduct] = useState(null);
  // Up to 4 other products in the same category.
  const [relatedProducts, setRelatedProducts] = useState([]);
  // Page loading, API error, selected quantity, and Add-to-Cart button loading state.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Fetch the product and then fetch related items in its category whenever `:id` changes.
  useEffect(() => {
    setLoading(true);
    setError('');
    setQuantity(1);

    productAPI
      .getById(id)
      .then((res) => {
        const fetched = res.data.data;
        setProduct(fetched);
        // Chain a second request to load products sharing the same category.
        return productAPI.getAll({ category: fetched.category });
      })
      .then((relRes) => {
        // Exclude the current product from the related products grid and cap at 4 items.
        const others = (relRes?.data?.data || []).filter((item) => item._id !== id);
        setRelatedProducts(others.slice(0, 4));
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Unable to load product details.')
      )
      .finally(() => setLoading(false));
  }, [id]);

  // Render skeleton placeholders while fetching from the backend.
  if (loading) {
    return (
      <div className="container page-section">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
          }}
        >
          <div className="skeleton-box" style={{ height: '420px' }} />
          <div>
            <div className="skeleton-box" style={{ height: '24px', width: '40%', marginBottom: '1rem' }} />
            <div className="skeleton-box" style={{ height: '40px', width: '85%', marginBottom: '1rem' }} />
            <div className="skeleton-box" style={{ height: '140px', marginBottom: '1rem' }} />
          </div>
        </div>
      </div>
    );
  }

  // Render an error alert with a link back to the Shop if the product ID was invalid or missing.
  if (error || !product) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <Link to="/shop" className="btn btn-outline btn-pill">
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    );
  }

  const inCompare = isInCompare(product._id);
  const hasRealRating =
    typeof product.rating === 'number' &&
    product.rating > 0 &&
    typeof product.numReviews === 'number' &&
    product.numReviews > 0;

  // Add the selected quantity to the cart and display success or stock error notifications.
  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const res = await addToCart(product, quantity);
      showToast('success', res.message || `${product.name} added to cart.`);
    } catch (err) {
      showToast(
        'error',
        err.response?.data?.message || err.message || 'Failed to add to cart.'
      );
    } finally {
      setAdding(false);
    }
  };

  // Add or remove this product from CompareContext (max 4 items).
  const handleCompareToggle = () => {
    const res = toggleCompare(product._id);
    if (res.limitReached) {
      showToast('error', 'You can compare up to 4 products at a time.');
    } else if (res.added) {
      showToast('success', 'Added to Green Product Comparison.');
    } else {
      showToast('success', 'Removed from Green Product Comparison.');
    }
  };

  // Four Eco Score pillars matching backend/utils/ecoScore.js so each renders as a progress bar.
  const pillars = [
    { label: 'Material Sustainability', value: product.materialScore, max: 30 },
    { label: 'Reusability & Lifespan', value: product.reusabilityScore, max: 30 },
    { label: 'Packaging Impact', value: product.packagingScore, max: 20 },
    { label: 'Lifecycle & Production', value: product.lifecycleScore, max: 20 },
  ];

  return (
    <div>
      {/* Main Product Detail Surface (Warm Cream) */}
      <div className="container page-section">
        {/* Breadcrumb trail + Back button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.65rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', color: 'var(--color-muted)' }}>
            <Link to="/" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>Home</Link>
            <span>/</span>
            <Link to={`/shop?category=${encodeURIComponent(product.category)}`} style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
              {product.category}
            </Link>
            <span>/</span>
            <span style={{ color: 'var(--color-charcoal)' }}>{product.name}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-outline btn-sm btn-pill"
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        {/* Main Product Showcase: Left image frame + Right product details */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '2.75rem',
            alignItems: 'start',
          }}
        >
          {/* Left: Product Gallery Frame with floating Eco Score badge */}
          <div
            className="card"
            style={{
              overflow: 'hidden',
              backgroundColor: 'var(--color-soft-beige)',
              borderRadius: 'var(--radius-lg)',
              position: 'relative',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <SafeImage
              src={product.image}
              alt={product.name}
              loading="eager"
              style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                top: '1.1rem',
                left: '1.1rem',
                backgroundColor: 'var(--color-deep-green)',
                color: '#FFFFFF',
                padding: '0.5rem 0.95rem',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.85 }}>
                Eco Score
              </div>
              <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {product.ecoScore}/100
              </div>
            </div>
          </div>

          {/* Right: Details, Quantity Picker, Actions, Sustainability Specs, and Eco Breakdown */}
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <span className="eco-badge">{product.category}</span>
              {product.ecoBadge && <span className="eco-badge">{product.ecoBadge}</span>}
              {product.ecoGrade && (
                <span
                  className="eco-badge"
                  style={{
                    backgroundColor: 'var(--color-deep-green)',
                    color: '#fff',
                    borderColor: 'var(--color-deep-green)',
                  }}
                >
                  {product.ecoGrade}
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', color: 'var(--color-deep-green)', marginBottom: '0.75rem' }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {hasRealRating && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Star size={16} fill="var(--color-star)" color="var(--color-star)" />
                  <strong className="tabular-nums">{Number(product.rating).toFixed(1)}</strong>
                  <span style={{ color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                    ({product.numReviews} reviews)
                  </span>
                </div>
              )}

              <span
                className="eco-badge"
                style={{
                  backgroundColor: product.stock > 0 ? 'var(--color-light-sage)' : 'var(--color-danger-bg)',
                  color: product.stock > 0 ? 'var(--color-deep-green)' : 'var(--color-danger)',
                  borderColor: product.stock > 0 ? 'var(--color-sage-border)' : '#FECACA',
                }}
              >
                {product.stock > 0 ? `${product.stock} available in stock` : 'Out of Stock'}
              </span>
            </div>

            <div className="tabular-nums" style={{ fontSize: '2.15rem', fontWeight: 800, color: 'var(--color-forest)', marginBottom: '1rem' }}>
              {formatINR(product.price)}
            </div>

            <p style={{ color: 'var(--color-charcoal-soft)', marginBottom: '1.6rem', lineHeight: 1.7 }}>
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: '#fff',
                  padding: '0.22rem',
                }}
              >
                <button
                  type="button"
                  className="btn btn-sm btn-pill"
                  style={{ backgroundColor: 'var(--color-cream)' }}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="tabular-nums" style={{ padding: '0 1rem', fontWeight: 700 }}>{quantity}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-pill"
                  style={{ backgroundColor: 'var(--color-cream)' }}
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg btn-pill"
                disabled={adding || product.stock <= 0}
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} />
                {adding ? 'Adding...' : product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                className={`btn btn-lg btn-pill ${inCompare ? 'btn-secondary' : 'btn-outline'}`}
                onClick={handleCompareToggle}
              >
                {inCompare ? <Check size={18} /> : <Scale size={18} />}
                {inCompare ? 'In Comparison' : 'Compare'}
              </button>

              {inCompare && (
                <Link to="/compare" className="btn btn-secondary btn-sm btn-pill">
                  Open Comparison &rarr;
                </Link>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.85rem',
                color: 'var(--color-charcoal-soft)',
                marginBottom: '1.6rem',
              }}
            >
              <Truck size={15} color="var(--color-forest)" />
              <span>Free plastic-free shipping on orders above ₹999 &middot; Cash on Delivery available</span>
            </div>

            {/* Sustainability Specifications Card */}
            <div className="card" style={{ padding: '1.45rem', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--color-deep-green)' }}>
                Sustainability Specifications
              </h2>
              <div style={{ display: 'grid', gap: '0.85rem', fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <Leaf size={18} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Primary Material:</strong> {product.material}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <Recycle size={18} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Reusability &amp; Lifespan:</strong> {product.reusability}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <Package size={18} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Packaging Type:</strong> {product.packagingType}
                  </div>
                </div>
              </div>

              {product.sustainabilityCharacteristics?.length > 0 && (
                <div style={{ marginTop: '1.1rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {product.sustainabilityCharacteristics.map((char) => (
                    <span key={char} className="eco-badge">
                      {char}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Transparent Eco Score Breakdown */}
            <div className="card" style={{ padding: '1.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.95rem' }}>
                <h2 style={{ fontSize: '1.1rem', color: 'var(--color-deep-green)' }}>Eco Score Breakdown</h2>
                <strong className="tabular-nums" style={{ color: 'var(--color-forest)', fontSize: '1.08rem' }}>
                  {product.ecoScore} / 100
                </strong>
              </div>
              <div style={{ display: 'grid', gap: '0.8rem' }}>
                {pillars.map((pillar) => {
                  const pct = Math.round((pillar.value / pillar.max) * 100);
                  return (
                    <div key={pillar.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.3rem' }}>
                        <span>{pillar.label}</span>
                        <strong className="tabular-nums">{pillar.value} / {pillar.max}</strong>
                      </div>
                      <div style={{ height: '9px', backgroundColor: 'var(--color-light-sage)', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, var(--color-forest), #2F7A52)',
                            borderRadius: '999px',
                            transition: 'width 0.35s ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products on Light Sage Band */}
      {relatedProducts.length > 0 && (
        <section className="section-band section-band-sage">
          <SectionWaveDivider fill="#F8F6EF" variant="arch" />
          <BotanicalSprig side="right" />
          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <div className="section-header">
              <div>
                <h2 className="section-title">Related Sustainable Products</h2>
                <p className="section-subtitle">
                  More eco-friendly choices in {product.category}
                </p>
              </div>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="view-all-pill"
              >
                View Category &rarr;
              </Link>
            </div>

            <div className="home-products-grid">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel._id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
