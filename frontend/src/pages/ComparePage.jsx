// Import React hooks for fetching catalogue options and comparison data.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
// Import comparison, cart, and rubric icons.
import { Scale, Plus, X, ShoppingBag, Info, Award, RotateCcw } from 'lucide-react';
// Import productAPI (GET /api/products, /api/products/compare, and /api/products/eco-rubric).
import { productAPI } from '../services/api';
// Import Context hooks for selected comparison IDs, cart actions, and toast alerts.
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * ComparePage component (`/compare`):
 * Lets visitors compare 2 to 4 sustainable products side by side across price, materials,
 * reusability, packaging, and the 4-pillar Eco Score rubric.
 */
const ComparePage = () => {
  const { compareIds, toggleCompare, setCompareList, removeCompareId, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  // Full product list used to populate the "Add a product to compare..." dropdown.
  const [allProducts, setAllProducts] = useState([]);
  // Structured comparison payload ({ products, highlights, rubric }) returned by GET /api/products/compare.
  const [comparisonData, setComparisonData] = useState(null);
  // 4-pillar rubric descriptions displayed at the bottom of the page.
  const [rubric, setRubric] = useState([]);
  // Tracks the dropdown selection (always resets back to '' after adding).
  const [selectedToAdd, setSelectedToAdd] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load all products (for the dropdown) and the Eco Score rubric once on mount.
  useEffect(() => {
    Promise.all([productAPI.getAll({}), productAPI.getEcoRubric()])
      .then(([prodRes, rubricRes]) => {
        setAllProducts(prodRes.data.data);
        setRubric(rubricRes.data.data.rubric);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Fetch side-by-side comparison data whenever `compareIds` changes and has at least 2 products.
  useEffect(() => {
    if (compareIds.length < 2) {
      setComparisonData(null);
      return;
    }

    setError('');
    productAPI
      .compare(compareIds)
      .then((res) => setComparisonData(res.data.data))
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to compare selected products.');
        setComparisonData(null);
      });
  }, [compareIds]);

  // Handle choosing a product from the selector dropdown.
  const handleAddSelect = (e) => {
    const id = e.target.value;
    setSelectedToAdd('');
    if (!id) return;
    const res = toggleCompare(id);
    if (res.limitReached) {
      showToast('error', 'You can compare up to 4 products at a time.');
    }
  };

  // Convenience button that picks the first 3 products so visitors can preview comparison immediately.
  const handleQuickCompareSample = () => {
    if (allProducts.length < 2) return;
    const picks = allProducts.slice(0, 3).map((p) => p._id);
    setCompareList(picks);
  };

  // Add one of the compared products directly to the shopping cart.
  const handleAddToCart = async (product) => {
    try {
      await addToCart(product, 1);
      showToast('success', `${product.name} added to cart.`);
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Could not add to cart.');
    }
  };

  // Exclude already-selected products from the dropdown, and gather selected product objects for chip labels.
  const availableOptions = allProducts.filter((p) => !compareIds.includes(p._id));
  const selectedObjects = allProducts.filter((p) => compareIds.includes(p._id));

  return (
    <div>
      {/* Soft Beige Editorial Header Band */}
      <section className="page-band-header band-beige">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">Green Product Comparison</h1>
            <p className="page-band-subtitle">
              Compare 2 to 4 sustainable products side by side across price, primary materials,
              packaging, reusability, and our transparent 100-point Eco Score.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {compareIds.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm btn-pill" onClick={clearCompare}>
                <RotateCcw size={14} /> Clear Selection
              </button>
            )}
            <button type="button" className="btn btn-primary btn-sm btn-pill" onClick={handleQuickCompareSample}>
              Auto-Pick 3 Sample Products
            </button>
          </div>
        </div>
      </section>

      <div className="container page-section">
        {/* Product Selector Bar: displays selected chips and dropdown to add more */}
        <div className="card" style={{ padding: '1.3rem', marginBottom: '1.6rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <strong className="tabular-nums" style={{ fontSize: '0.92rem' }}>
                Selected ({compareIds.length}/4):
              </strong>
              {selectedObjects.length === 0 ? (
                <span style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                  No products selected yet.
                </span>
              ) : (
                selectedObjects.map((p) => (
                  <span
                    key={p._id}
                    className="eco-badge"
                    style={{ padding: '0.35rem 0.78rem', fontSize: '0.82rem' }}
                  >
                    {p.name}
                    <button
                      type="button"
                      onClick={() => removeCompareId(p._id)}
                      aria-label={`Remove ${p.name}`}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        color: 'var(--color-forest)',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: '260px' }}>
              <Plus size={16} color="var(--color-forest)" />
              <select
                className="form-select"
                value={selectedToAdd}
                onChange={handleAddSelect}
                disabled={compareIds.length >= 4 || loading}
                aria-label="Add product to comparison"
              >
                <option value="">
                  {compareIds.length >= 4
                    ? 'Maximum 4 products selected'
                    : 'Add a product to compare...'}
                </option>
                {availableOptions.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({formatINR(p.price)} · Eco {p.ecoScore})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Show prompt if fewer than 2 products are selected; otherwise render the comparison table. */}
        {compareIds.length < 2 ? (
          <div className="card" style={{ padding: '3.25rem 1.5rem', textAlign: 'center', marginBottom: '2rem' }}>
            <Scale size={44} color="var(--color-sage)" style={{ margin: '0 auto 0.9rem' }} />
            <h2 style={{ marginBottom: '0.45rem' }}>Select at least 2 products to compare</h2>
            <p style={{ color: 'var(--color-muted)', marginBottom: '1.35rem', maxWidth: '520px', marginInline: 'auto' }}>
              Use the dropdown above, click the scale icon on any product card in the Shop, or try a
              sample comparison right away.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-pill" onClick={handleQuickCompareSample}>
                Compare 3 Sample Products
              </button>
              <Link to="/shop" className="btn btn-outline btn-pill">
                Browse Catalogue
              </Link>
            </div>
          </div>
        ) : comparisonData ? (
          <div className="compare-table-wrap" style={{ marginBottom: '2.25rem' }}>
            <table className="compare-table">
              <thead>
                <tr>
                  <th className="compare-attr-col">Sustainability Attribute</th>
                  {comparisonData.products.map((p) => (
                    <th key={p._id} style={{ minWidth: '235px', backgroundColor: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <Link
                          to={`/products/${p._id}`}
                          style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-deep-green)' }}
                        >
                          {p.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCompareId(p._id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)' }}
                          title="Remove"
                          aria-label={`Remove ${p.name}`}
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '0.2rem' }}>
                        {p.category}
                      </div>
                      <SafeImage
                        src={p.image}
                        alt={p.name}
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-sm)',
                          marginTop: '0.75rem',
                          backgroundColor: 'var(--color-cream)',
                        }}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="compare-attr-col">Overall Eco Score</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span
                          className="tabular-nums"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0.35rem 0.85rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'var(--color-deep-green)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '1.1rem',
                          }}
                        >
                          {p.ecoScore} / 100
                        </span>
                        {/* Badge whichever product(s) tied for highest Eco Score in this comparison. */}
                        {p.ecoScore === comparisonData.highlights.highestEcoScore && (
                          <span className="eco-badge">
                            <Award size={12} /> Top Eco Score
                          </span>
                        )}
                      </div>
                      <div className="compare-mini-bar" style={{ marginTop: '0.55rem' }}>
                        <div className="compare-mini-fill" style={{ width: `${p.ecoScore}%` }} />
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)', marginTop: '0.35rem' }}>
                        {p.ecoGrade}
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Price</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>
                      <strong className="tabular-nums" style={{ fontSize: '1.15rem', color: 'var(--color-deep-green)' }}>
                        {formatINR(p.price)}
                      </strong>
                      {/* Badge whichever product(s) have the lowest price among compared items. */}
                      {p.price === comparisonData.highlights.lowestPrice && (
                        <span className="eco-badge" style={{ marginLeft: '0.5rem' }}>
                          Best Value
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Primary Material</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>{p.material}</td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Reusability &amp; Lifespan</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>{p.reusability}</td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Packaging Type</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>{p.packagingType}</td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Sustainability Highlights</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>
                      <ul style={{ paddingLeft: '1.1rem', fontSize: '0.86rem', display: 'grid', gap: '0.3rem' }}>
                        {(p.sustainabilityCharacteristics || []).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">4-Pillar Score Breakdown</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id} style={{ fontSize: '0.84rem' }}>
                      <div style={{ display: 'grid', gap: '0.35rem' }} className="tabular-nums">
                        <div>Material: <strong>{p.materialScore}/30</strong></div>
                        <div>Reusability: <strong>{p.reusabilityScore}/30</strong></div>
                        <div>Packaging: <strong>{p.packagingScore}/20</strong></div>
                        <div>Lifecycle: <strong>{p.lifecycleScore}/20</strong></div>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="compare-attr-col">Action</td>
                  {comparisonData.products.map((p) => (
                    <td key={p._id}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm btn-pill"
                        disabled={p.stock <= 0}
                        onClick={() => handleAddToCart(p)}
                      >
                        <ShoppingBag size={14} />
                        {p.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* Documented Eco Score Rubric on Pale Green Band */}
      <section className="page-surface-pale">
        <div className="container">
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-deep-green)' }}>
            <Info size={19} color="var(--color-forest)" /> How EcoBasket Calculates the Eco Score (100 Points)
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--color-charcoal-soft)', marginBottom: '1.35rem', maxWidth: '72ch' }}>
            Our scoring rubric is computed transparently from four documented product attributes stored
            in MongoDB. Scores compare relative environmental attributes across our catalogue.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: '1.1rem' }}>
            {rubric.map((item) => (
              <div
                key={item.key}
                className="card"
                style={{
                  padding: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--color-deep-green)' }}>{item.label}</strong>
                  <span className="eco-badge tabular-nums">Max {item.maxScore}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-charcoal-soft)' }}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComparePage;
