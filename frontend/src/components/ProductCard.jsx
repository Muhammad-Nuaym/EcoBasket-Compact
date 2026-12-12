// Import useState to track loading state while adding an item to the cart.
import { useState } from 'react';
// Import Link to navigate to the individual ProductDetailsPage when clicking the image or title.
import { Link } from 'react-router-dom';
// Import icons for rating stars, cart, comparison scale, checkmark, and Eco Score leaf.
import { Star, ShoppingCart, Scale, Check, Leaf } from 'lucide-react';
// Import shared Context hooks for cart updates, comparison toggles, and toast messages.
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
// Import currency formatter (`₹`) from frontend/src/utils/currency.js.
import { formatINR } from '../utils/currency';
// Import SafeImage so broken product images fall back cleanly to a local image.
import SafeImage from './SafeImage';

/**
 * ProductCard component: reusable product tile rendered on HomePage, ShopPage, and ProductDetailsPage.
 * Prop `product`: a Product document fetched from MongoDB via GET /api/products.
 */
const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();
  // Prevents double-clicking "Add to Cart" while an API request is in flight.
  const [adding, setAdding] = useState(false);

  // Check whether this product is currently in the visitor's comparison list.
  const compared = isInCompare(product._id);

  // Only render a crossed-out original price if the product carries a valid higher originalPrice.
  const hasOriginalPrice =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  // Only show rating stars when the product actually has customer reviews recorded.
  const hasRealRating =
    typeof product.rating === 'number' &&
    product.rating > 0 &&
    typeof product.numReviews === 'number' &&
    product.numReviews > 0;

  /**
   * Adds 1 unit of this product to the cart (MongoDB if logged in, localStorage if guest)
   * and shows a success or stock-limit error toast.
   */
  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product, 1);
      showToast('success', `${product.name} added to cart.`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Could not add item.';
      showToast('error', msg);
    } finally {
      setAdding(false);
    }
  };

  /**
   * Adds or removes this product from CompareContext (max 4 products) and displays feedback.
   */
  const handleCompare = () => {
    const result = toggleCompare(product._id);
    if (result.limitReached) {
      showToast('error', 'You can compare up to 4 products at once.');
    } else if (result.added) {
      showToast('success', `${product.name} added to comparison.`);
    } else {
      showToast('success', `${product.name} removed from comparison.`);
    }
  };

  return (
    <article className="product-card">
      {/* Top image area with floating Eco Score badge and Compare toggle button. */}
      <div className="product-img-frame">
        <div className="product-img-wrap">
          <Link to={`/products/${product._id}`} style={{ display: 'block', height: '100%' }}>
            <SafeImage src={product.image} alt={product.name} />
          </Link>

          {typeof product.ecoScore === 'number' && (
            <div className="product-score-badge tabular-nums" title="EcoBasket 100-Point Eco Score">
              <Leaf size={12} aria-hidden="true" />
              <span>Eco: {product.ecoScore}/100</span>
            </div>
          )}

          <button
            type="button"
            className={`product-compare-circle ${compared ? 'active' : ''}`}
            onClick={handleCompare}
            title={compared ? 'Remove from comparison' : 'Add to Green Comparison'}
            aria-label={compared ? 'Remove from comparison' : 'Add to Green Comparison'}
          >
            {compared ? <Check size={15} /> : <Scale size={15} />}
          </button>
        </div>
      </div>

      {/* Card body: category, eco badge, title, primary material, optional rating, price, stock, and Add button. */}
      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-category">{product.category}</span>
          {product.ecoBadge && <span className="product-eco-chip">{product.ecoBadge}</span>}
        </div>

        <Link to={`/products/${product._id}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>

        {product.material && (
          <p className="product-sustainability-note" title={product.material}>
            {product.material}
          </p>
        )}

        {hasRealRating && (
          <div className="product-rating tabular-nums">
            <Star size={14} fill="var(--color-star)" color="var(--color-star)" aria-hidden="true" />
            <strong style={{ color: 'var(--color-charcoal)' }}>
              {Number(product.rating).toFixed(1)}
            </strong>
            <span>({product.numReviews})</span>
          </div>
        )}

        <div className="product-footer">
          <div className="product-price-wrap">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem' }}>
              <span className="product-price">{formatINR(product.price)}</span>
              {hasOriginalPrice && (
                <span className="product-original-price tabular-nums">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            <span
              className="product-stock-label"
              style={{
                color: product.stock > 0 ? 'var(--color-sage-text)' : 'var(--color-danger)',
              }}
            >
              <span
                className="stock-dot"
                style={{
                  backgroundColor: product.stock > 0 ? 'var(--color-forest)' : 'var(--color-danger)',
                }}
              />
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm btn-pill"
            disabled={adding || product.stock <= 0}
            onClick={handleAdd}
          >
            <ShoppingCart size={14} aria-hidden="true" />
            {adding ? 'Adding...' : product.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
