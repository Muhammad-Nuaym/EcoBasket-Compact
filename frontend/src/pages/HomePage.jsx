// Import React hooks: useEffect runs API requests/timers after mount; useState stores page data and UI states.
import { useEffect, useState } from 'react';
// Import Link for client-side navigation.
import { Link } from 'react-router-dom';
// Import UI icons from lucide-react.
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Award,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
// Import product API helpers from frontend/src/services/api.js.
import { productAPI } from '../services/api';
// Import Context hook for toast notifications.
import { useToast } from '../context/ToastContext';
// Import reusable UI components.
import ProductCard from '../components/ProductCard';
import SafeImage from '../components/SafeImage';
import { SectionWaveDivider, BotanicalSprig } from '../components/SectionDecor';

// Lookup map matching each of the 8 database categories to a local cover photograph in public/images/.
const CATEGORY_META = {
  'Personal Care': { image: '/images/bamboo-toothbrush.jpg' },
  'Reusable Drinkware': { image: '/images/steel-bottle.jpg' },
  'Bags & Accessories': { image: '/images/cotton-tote.jpg' },
  'Sustainable Clothing': { image: '/images/hemp-overshirt.jpg' },
  'Indoor Plants': { image: '/images/snake-plant.jpg' },
  'Organic Food': { image: '/images/organic-matcha.jpg' },
  'Recycled Goods': { image: '/images/recycled-notebook.jpg' },
  'Household Products': { image: '/images/swedish-dishcloths.jpg' },
};

// Slide definitions for the homepage Hero carousel, keeping copy, image paths, alt text, and CTA links together.
const HERO_SLIDES = [
  {
    id: 'eco-living',
    titleTop: 'Shop Eco-Friendly.',
    titleBottom: 'Live Sustainably.',
    description:
      'Discover thoughtfully curated eco-friendly products — from reusable everyday essentials to sustainable living solutions.',
    highlightTag: '90% Recycled Steel · Zero Single-Use Plastic',
    image: '/images/hero-slide-1.jpg',
    objectPosition: 'center center',
    alt: 'Potted green plant, stainless steel bottle, organic cotton tote, and folded cloth on sunlit oak table',
    primaryCta: { label: 'Shop Now', to: '/shop' },
    secondaryHref: '#categories',
    secondaryLabel: 'Explore Categories',
  },
  {
    id: 'reusable-today',
    titleTop: 'Reusable Today.',
    titleBottom: 'Better Tomorrow.',
    description:
      'Replace single-use disposables with insulated recycled steel bottles, FSC-harvested bamboo care, and refillable glass dispensers built to last.',
    highlightTag: 'Refillable Glass · FSC-Harvested Bamboo',
    image: '/images/hero-slide-2.jpg',
    objectPosition: 'center center',
    alt: 'Bamboo toothbrushes in glass jar, frosted glass refillable dispensers, and wooden brush on oak counter',
    primaryCta: { label: 'Shop Reusable Goods', to: '/shop?category=Reusable%20Drinkware' },
    secondaryHref: '#categories',
    secondaryLabel: 'Explore Categories',
  },
  {
    id: 'bring-nature',
    titleTop: 'Bring Nature',
    titleBottom: 'Into Your Home.',
    description:
      'Refresh your living space with peat-free indoor plants, organic shade-grown matcha, raw honey, and home-compostable household cloths.',
    highlightTag: 'Peat-Free Coir Soil · Compostable Home Care',
    image: '/images/hero-slide-3.jpg',
    objectPosition: 'center center',
    alt: 'Lush indoor monstera plant in natural terracotta and concrete planter beside linen armchair',
    primaryCta: { label: 'Shop Indoor Plants', to: '/shop?category=Indoor%20Plants' },
    secondaryHref: '#categories',
    secondaryLabel: 'Explore Categories',
  },
];

// Data array driving the 4 "Why Choose EcoBasket?" cards in section 4.
const WHY_CHOOSE_ITEMS = [
  {
    Icon: Leaf,
    title: 'Sustainable Products',
    description: 'Renewable bamboo, organic cotton, reclaimed ceramic, and recycled materials.',
  },
  {
    Icon: PackageCheck,
    title: 'Eco-Friendly Packaging',
    description: 'Unbleached kraft boxes, paper tape, and zero single-use shipping plastics.',
  },
  {
    Icon: Award,
    title: 'Transparent Eco Scores',
    description: 'Open 100-point rubric auditing material, reuse, packaging, and lifecycle.',
  },
  {
    Icon: ShieldCheck,
    title: 'Conscious Shopping',
    description: 'Verified Eco Score ratings, COD checkout, and live order tracking.',
  },
];

/**
 * HomePage component (`/`):
 * Renders the 6 editorial storefront sections, fetches live products/categories from MongoDB,
 * and manages the auto-advancing hero carousel.
 */
const HomePage = () => {
  const { showToast } = useToast();

  // Products displayed in the "Featured Products" grid (up to 4).
  const [featuredProducts, setFeaturedProducts] = useState([]);
  // All 8 categories with live counts returned by GET /api/products/categories.
  const [categories, setCategories] = useState([]);
  // Controls skeleton loading cards while initial homepage requests are running.
  const [loading, setLoading] = useState(true);
  // Active index in HERO_SLIDES and pause flag when hovering/focusing the hero area.
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  // Fetch featured products and category counts in parallel on page mount.
  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        // Promise.all runs both API calls at the same time so the page finishes loading faster.
        const [featuredRes, catRes] = await Promise.all([
          productAPI.getAll({ featured: 'true' }),
          productAPI.getCategories(),
        ]);
        const featuredList = featuredRes.data.data || [];
        // Keep the homepage uncluttered by showing 4 featured cards.
        setFeaturedProducts(featuredList.slice(0, 4));
        setCategories(catRes.data.data || []);
      } catch {
        showToast('error', 'Could not load storefront products.');
      } finally {
        setLoading(false);
      }
    };
    fetchHomepageData();
  }, [showToast]);

  const totalSlides = HERO_SLIDES.length;

  // Automatically cycle hero slides every 6.5 seconds unless paused or the user prefers reduced motion.
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (heroPaused || totalSlides <= 1 || prefersReducedMotion) return undefined;
    const timer = setInterval(() => {
      // Modulo (%) wraps the index back to 0 after reaching the last slide.
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 6500);
    // Clear the timer on unmount or whenever the user manually changes slides/pauses.
    return () => clearInterval(timer);
  }, [heroPaused, totalSlides, activeSlide]);

  // Step backward one slide, wrapping from index 0 to the last slide.
  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  // Step forward one slide, wrapping from the last slide back to index 0.
  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  // Fallback to slide 0 if activeSlide is ever out of bounds.
  const currentSlide = HERO_SLIDES[activeSlide] || HERO_SLIDES[0];

  return (
    <div>
      {/* 1. Hero Section — Warm Cream (#F8F6EF) Split Carousel */}
      <section className="hero-wrapper" aria-label="Featured collections">
        <BotanicalSprig side="left" />
        <BotanicalSprig side="right" />

        <div className="container hero-stage">
          <div
            className="hero-split"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            onFocus={() => setHeroPaused(true)}
            onBlur={() => setHeroPaused(false)}
          >
            <div className="hero-copy-col">
              <h1 className="hero-heading">
                {currentSlide.titleTop}
                <span className="hero-heading-highlight">{currentSlide.titleBottom}</span>
              </h1>
              <p className="hero-description">{currentSlide.description}</p>

              <div className="hero-cta">
                <Link to={currentSlide.primaryCta.to} className="btn btn-primary btn-lg btn-pill">
                  {currentSlide.primaryCta.label} <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a href={currentSlide.secondaryHref} className="btn btn-outline btn-lg btn-pill">
                  {currentSlide.secondaryLabel}
                </a>
              </div>

              <div className="hero-pagination-row">
                {totalSlides > 1 && (
                  <div className="hero-dots" role="tablist" aria-label="Hero slides">
                    {HERO_SLIDES.map((slide, index) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={index === activeSlide}
                        aria-label={`Slide ${index + 1}: ${slide.titleTop}`}
                        className={`hero-dot ${index === activeSlide ? 'active' : ''}`}
                        onClick={() => setActiveSlide(index)}
                      />
                    ))}
                  </div>
                )}
                <span className="hero-slide-tag">
                  <Leaf size={13} aria-hidden="true" />
                  <span>{currentSlide.highlightTag}</span>
                </span>
              </div>
            </div>

            <div className="hero-visual-col">
              <div className="hero-media-frame">
                <SafeImage
                  key={currentSlide.image}
                  src={currentSlide.image}
                  alt={currentSlide.alt}
                  className="hero-bg-img"
                  style={{ objectPosition: currentSlide.objectPosition }}
                  loading="eager"
                />

                {totalSlides > 1 && (
                  <>
                    <button
                      type="button"
                      className="hero-side-arrow prev"
                      aria-label="Previous hero slide"
                      onClick={handlePrevSlide}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="hero-side-arrow next"
                      aria-label="Next hero slide"
                      onClick={handleNextSlide}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category — Light Sage (#EAF1E6) */}
      <section id="categories" className="section-band section-band-sage">
        <SectionWaveDivider fill="#F8F6EF" variant="arch" />
        <BotanicalSprig side="left" />
        <BotanicalSprig side="right" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="section-header-centered">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">
              Find the perfect eco-friendly products for a greener tomorrow.
            </p>
            <Link to="/shop" className="view-all-pill">
              View All Categories <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="category-grid-8">
            {categories.map((cat) => {
              const meta = CATEGORY_META[cat.name] || { image: '/images/cotton-tote.jpg' };
              return (
                <Link
                  key={cat.name}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="category-ref-card"
                >
                  <SafeImage src={meta.image} alt={`${cat.name} sustainable products`} />
                  <div className="category-ref-scrim">
                    <div>
                      <span className="category-ref-name">{cat.name}</span>
                      <span className="category-ref-meta tabular-nums">
                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <span className="category-ref-arrow" aria-hidden="true">
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Products — Crisp White (#FFFFFF) */}
      <section className="section-band section-band-white">
        <SectionWaveDivider fill="#EAF1E6" variant="wave" />
        <BotanicalSprig side="right" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Eco-friendly choices for a better planet, verified with our 100-point Eco Score.
              </p>
            </div>
            <Link to="/shop" className="view-all-pill">
              View All Products <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Show loading skeletons until featured products arrive from the backend. */}
          {loading ? (
            <div className="home-products-grid">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="card" style={{ padding: '1rem' }}>
                  <div className="skeleton-box" style={{ height: '210px', marginBottom: '0.85rem' }} />
                  <div className="skeleton-box" style={{ height: '16px', width: '60%', marginBottom: '0.5rem' }} />
                  <div className="skeleton-box" style={{ height: '20px', width: '90%' }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="home-products-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Why Choose EcoBasket — Pale Green (#F1F5EC) */}
      <section className="section-band section-band-pale">
        <SectionWaveDivider fill="#FFFFFF" variant="arch" flip />
        <BotanicalSprig side="left" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="why-strip-layout">
            <div>
              <h2 className="section-title" style={{ marginBottom: '0.45rem' }}>
                Why Choose EcoBasket?
              </h2>
              <p className="section-subtitle">
                Because small choices make a big difference. Every product passes our transparent
                4-pillar sustainability rubric.
              </p>
            </div>

            <div className="why-pillars-row">
              {WHY_CHOOSE_ITEMS.map(({ Icon, title, description }) => (
                <div key={title} className="why-pillar-cell">
                  <div className="why-icon-circle">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 style={{ fontSize: '0.98rem', color: 'var(--color-deep-green)', fontWeight: 700 }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-charcoal-soft)', lineHeight: 1.55 }}>
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Sustainable Living Editorial — Light Sage (#EAF1E6) */}
      <section className="section-band section-band-sage">
        <SectionWaveDivider fill="#F1F5EC" variant="arch" />
        <BotanicalSprig side="left" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="editorial-living-grid">
            <div className="editorial-living-media">
              <SafeImage
                src="/images/living-editorial.jpg"
                alt="Hands holding a fresh green sapling in rich dark soil"
                loading="eager"
              />
            </div>

            <div className="editorial-living-body">
              <h2 className="section-title" style={{ marginBottom: '0.8rem' }}>
                Small Choices. Big Impact.
              </h2>
              <p
                style={{
                  color: 'var(--color-charcoal-soft)',
                  fontSize: '0.98rem',
                  lineHeight: 1.7,
                  marginBottom: '1.35rem',
                }}
              >
                Explore eco-friendly tips, sustainable lifestyle swaps, and plastic-free essentials
                that reduce daily household waste without compromising quality.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  padding: '0.9rem 0',
                  borderTop: '1px solid var(--color-sage-border)',
                  borderBottom: '1px solid var(--color-sage-border)',
                  marginBottom: '1.5rem',
                  width: '100%',
                }}
              >
                <div>
                  <strong style={{ display: 'block', color: 'var(--color-deep-green)', fontSize: '1.05rem' }}>
                    100% Plastic-Free
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-soft)' }}>
                    Kraft boxes &amp; paper tape on every order
                  </span>
                </div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--color-deep-green)', fontSize: '1.05rem' }}>
                    Free Delivery ₹999+
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-charcoal-soft)' }}>
                    Cash on Delivery supported nationwide
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/shop?category=Household%20Products" className="btn btn-primary btn-lg btn-pill">
                  Explore More <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/about" className="btn btn-outline btn-lg btn-pill">
                  Our Eco Rubric
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Promotional Cards — Forest Green (#174F32), Sage (#8EAA88) & Warm Cream (#F8F6EF) */}
      <section className="section-band section-band-white">
        <SectionWaveDivider fill="#EAF1E6" variant="wave" />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="promo-trio-grid">
            {/* Forest Green Card */}
            <div className="promo-banner-card promo-forest">
              <div className="promo-banner-content">
                <h3 style={{ color: '#FFFFFF', fontSize: '1.28rem', lineHeight: 1.2 }}>
                  Reusable Essentials
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#E2ECE0' }}>
                  Durable steel bottles &amp; glass tumblers built for years of daily use.
                </p>
                <Link to="/shop?category=Reusable%20Drinkware" className="btn btn-cream btn-sm btn-pill">
                  Shop Now <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div className="promo-banner-media">
                <SafeImage
                  src="/images/steel-bottle.jpg"
                  alt="Insulated recycled stainless steel bottle"
                  className="promo-banner-bg"
                  loading="eager"
                />
              </div>
            </div>

            {/* Sage Green Card */}
            <div className="promo-banner-card promo-sage">
              <div className="promo-banner-content">
                <h3 style={{ color: '#123B29', fontSize: '1.28rem', lineHeight: 1.2 }}>
                  Top Eco Scores (85+)
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#1A241C' }}>
                  Highest-rated sustainable essentials audited on our 100-point rubric.
                </p>
                <Link to="/shop" className="btn btn-primary btn-sm btn-pill">
                  Explore More <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
              <div className="promo-banner-media">
                <SafeImage
                  src="/images/promo-leaf.jpg"
                  alt="Fresh green botanical leaves"
                  className="promo-banner-bg"
                  loading="eager"
                />
              </div>
            </div>

            {/* Warm Cream Card */}
            <div className="promo-banner-card promo-cream">
              <div className="promo-banner-content">
                <h3 style={{ color: '#123B29', fontSize: '1.28rem', lineHeight: 1.2 }}>
                  Go Plastic-Free
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-soft)' }}>
                  Choose organic cotton &amp; free shipping on orders ₹999+.
                </p>
                <Link to="/shop?category=Bags%20%26%20Accessories" className="btn btn-primary btn-sm btn-pill">
                  <ShoppingBag size={14} aria-hidden="true" /> Shop Now
                </Link>
              </div>
              <div className="promo-banner-media">
                <SafeImage
                  src="/images/cotton-tote.jpg"
                  alt="Heavyweight organic cotton tote bag"
                  className="promo-banner-bg"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
