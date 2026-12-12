// Import React hooks for state, lifecycle effects, and memoized API callbacks.
import { useEffect, useState, useCallback } from 'react';
// Import useSearchParams to read/write URL query strings (?category=...&search=...) and Link for navigation.
import { useSearchParams, Link } from 'react-router-dom';
// Import filter, search, comparison, and empty-state icons.
import { Search, SlidersHorizontal, RotateCcw, Scale, ChevronDown, PackageSearch } from 'lucide-react';
// Import productAPI (GET /api/products and GET /api/products/categories).
import { productAPI } from '../services/api';
// Import reusable product tile and decorative sprig.
import ProductCard from '../components/ProductCard';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * ShopPage component (`/shop`):
 * Full product catalogue with keyword search, category chips, price range, minimum Eco Score,
 * in-stock filter, sort dropdown, and URL synchronization so filtered links can be shared.
 */
const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Products returned by MongoDB matching the active filters.
  const [products, setProducts] = useState([]);
  // Category names and item counts displayed in the left sidebar.
  const [categories, setCategories] = useState([]);
  // Loading skeleton state and API error banner message.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Controls whether the filter sidebar is expanded on mobile screens.
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filter states; search and category initialize from URL query parameters if present.
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minEcoScore, setMinEcoScore] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('featured');

  // Keep filter state updated when the user clicks a Navbar category link or submits a Navbar search while already on /shop.
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramSearch = searchParams.get('search');
    setCategory(paramCat || 'All');
    if (paramSearch !== null) setSearch(paramSearch);
  }, [searchParams]);

  // Load the 8 categories with counts once when ShopPage mounts.
  useEffect(() => {
    productAPI
      .getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  /**
   * Builds query parameters from active filters and calls GET /api/products.
   * Memoized with useCallback so the debounced useEffect only runs when a filter value changes.
   */
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort };
      if (search.trim()) params.search = search.trim();
      if (category && category !== 'All') params.category = category;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;
      if (minEcoScore !== '') params.minEcoScore = minEcoScore;
      if (inStockOnly) params.inStock = 'true';

      const res = await productAPI.getAll(params);
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, minEcoScore, inStockOnly, sort]);

  // Debounce API calls by 200ms so typing in search or price boxes does not send a request on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  /**
   * Updates both React `category` state and the browser URL query string when clicking a category chip.
   */
  const handleCategorySelect = (nextCategory) => {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextCategory);
    }
    setSearchParams(nextParams);
  };

  /**
   * Clears all filters back to defaults and removes query parameters from the URL.
   */
  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setMinEcoScore('');
    setInStockOnly(false);
    setSort('featured');
    setSearchParams({});
  };

  // Used to show or hide the "Clear" button in the sidebar header.
  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    minEcoScore !== '' ||
    inStockOnly;

  // Total product count across all categories displayed beside "All Categories".
  const totalCategoryCount = categories.reduce((sum, c) => sum + (c.count || 0), 0);

  return (
    <div>
      {/* Light Sage Editorial Page Header Band */}
      <section className="page-band-header band-sage">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">
              {category !== 'All' ? category : 'Sustainable Product Collection'}
            </h1>
            <p className="page-band-subtitle">
              Filter by category, price, availability, and 100-point Eco Score to find verified
              plastic-free and reusable essentials.
            </p>
          </div>

          <Link to="/compare" className="btn btn-outline btn-pill">
            <Scale size={16} /> Compare Products
          </Link>
        </div>
      </section>

      {/* Main Catalog Surface (Warm Cream) */}
      <div className="container page-section">
        <button
          type="button"
          className="btn btn-outline mobile-filter-toggle"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-expanded={mobileFiltersOpen}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={16} color="var(--color-forest)" />
            {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
          </span>
          <ChevronDown
            size={16}
            style={{
              transform: mobileFiltersOpen ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s ease',
            }}
          />
        </button>

        <div className="shop-layout">
          {/* Sidebar Filters */}
          <aside className={`filter-sidebar ${mobileFiltersOpen ? '' : 'is-collapsed-mobile'}`}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.15rem',
              }}
            >
              <h2 style={{ fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <SlidersHorizontal size={17} color="var(--color-forest)" /> Filters
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn btn-secondary btn-sm btn-pill"
                  style={{ padding: '0.28rem 0.72rem' }}
                >
                  <RotateCcw size={13} /> Clear
                </button>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shop-search">
                Search Products
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-muted)',
                  }}
                />
                <input
                  id="shop-search"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Bamboo, steel, cotton..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">Category</span>
              <div className="filter-chip-list">
                <button
                  type="button"
                  className={`filter-chip-btn ${category === 'All' ? 'active' : ''}`}
                  onClick={() => handleCategorySelect('All')}
                >
                  <span>All Categories</span>
                  <span className="tabular-nums">{totalCategoryCount}</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    className={`filter-chip-btn ${category === cat.name ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(cat.name)}
                  >
                    <span>{cat.name}</span>
                    <span className="tabular-nums">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Price Range (₹)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  placeholder="Min"
                  aria-label="Minimum price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  placeholder="Max"
                  aria-label="Maximum price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="eco-score-filter">
                Minimum Eco Score
              </label>
              <select
                id="eco-score-filter"
                className="form-select"
                value={minEcoScore}
                onChange={(e) => setMinEcoScore(e.target.value)}
              >
                <option value="">Any Eco Score</option>
                <option value="80">80+ (Exemplary)</option>
                <option value="85">85+ (Top Tier)</option>
                <option value="90">90+ (Ultra Low Impact)</option>
              </select>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                fontSize: '0.88rem',
                fontWeight: 500,
                cursor: 'pointer',
                paddingTop: '0.25rem',
              }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              In-stock items only
            </label>
          </aside>

          {/* Product Results Grid */}
          <div>
            {error && <div className="alert alert-error">{error}</div>}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
                marginBottom: '1.25rem',
                padding: '0.85rem 1.1rem',
                backgroundColor: 'var(--color-white)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>
                Showing <strong className="tabular-nums" style={{ color: 'var(--color-deep-green)' }}>{products.length}</strong>{' '}
                sustainable {products.length === 1 ? 'product' : 'products'}
                {category !== 'All' ? ` in ${category}` : ''}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <label htmlFor="sort-select" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  className="form-select"
                  style={{ width: 'auto', padding: '0.45rem 0.85rem' }}
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="featured">Featured First</option>
                  <option value="eco_desc">Highest Eco Score</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Highest Rated</option>
                  <option value="name_asc">Name (A–Z)</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="product-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="card" style={{ padding: '1rem' }}>
                    <div className="skeleton-box" style={{ height: '225px', marginBottom: '0.85rem' }} />
                    <div className="skeleton-box" style={{ height: '16px', width: '55%', marginBottom: '0.5rem' }} />
                    <div className="skeleton-box" style={{ height: '20px', width: '88%', marginBottom: '0.75rem' }} />
                    <div className="skeleton-box" style={{ height: '32px' }} />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center' }}>
                <PackageSearch size={42} color="var(--color-sage)" style={{ margin: '0 auto 0.85rem' }} />
                <h2 style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>No matching products found</h2>
                <p style={{ color: 'var(--color-muted)', marginBottom: '1.35rem', maxWidth: '44ch', marginInline: 'auto' }}>
                  Try broadening your price range, lowering the minimum Eco Score filter, or clearing
                  your current search terms.
                </p>
                <button type="button" className="btn btn-primary btn-pill" onClick={resetFilters}>
                  <RotateCcw size={15} /> Reset All Filters
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
