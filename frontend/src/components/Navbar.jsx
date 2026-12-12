// Import React state, effect, and ref hooks (useRef holds a DOM pointer for outside-click detection).
import { useState, useEffect, useRef } from 'react';
// Import React Router navigation links and hooks (NavLink automatically adds an 'active' class on matching routes).
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
// Import UI icons from lucide-react.
import {
  Leaf,
  ShoppingCart,
  Scale,
  User,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Package,
  Search,
  ChevronDown,
  Truck,
  Sparkles,
} from 'lucide-react';
// Import shared Context hooks for user session, cart counter, and comparison counter.
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
// Import productAPI to populate the Shop category dropdown with live counts from MongoDB.
import { productAPI } from '../services/api';
import BrandLogo from './BrandLogo';

/**
 * Navbar component: persistent top announcement bar + sticky navigation bar shown on all pages.
 * Connects to AuthContext, CartContext, and CompareContext so login state and item badges update live.
 */
const Navbar = () => {
  // Controls whether the mobile slide-down menu is open.
  const [menuOpen, setMenuOpen] = useState(false);
  // Controls whether the desktop "Shop" category dropdown is open.
  const [shopOpen, setShopOpen] = useState(false);
  // Stores [{ name, count }] returned by GET /api/products/categories.
  const [categories, setCategories] = useState([]);
  // Controlled input state for the desktop and mobile product search bars.
  const [searchQuery, setSearchQuery] = useState('');

  // Read live auth status, cart item count, and comparison selection count from Context.
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const { compareIds } = useCompare();
  const navigate = useNavigate();
  const location = useLocation();
  // DOM reference pointing to the Shop dropdown wrapper so we can detect clicks outside it.
  const dropdownRef = useRef(null);

  // Fetch category counts once on mount so the Shop dropdown always reflects database categories.
  useEffect(() => {
    productAPI
      .getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  // Automatically close the mobile drawer and Shop dropdown whenever the user navigates to a new URL.
  useEffect(() => {
    setShopOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Attach a global mousedown listener to close the Shop dropdown when clicking anywhere outside it.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShopOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    // Clean up listener on unmount to prevent memory leaks.
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Log the user out via AuthContext, close mobile drawer, and redirect to the homepage.
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  // Submit the navbar search form by navigating to ShopPage with ?search=... in the URL.
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMenuOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  // Highlights the "Shop" button whenever the user is viewing /shop.
  const isShopActive = location.pathname === '/shop';

  return (
    <>
      {/* Top Deep Forest Green Announcement Bar */}
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <div className="announcement-item">
            <Truck size={14} aria-hidden="true" />
            <span>Free Shipping on Orders Above ₹999 | Shop Sustainably</span>
          </div>
          <div className="announcement-right">
            <span className="announcement-item">
              <Leaf size={13} aria-hidden="true" /> Go Green
            </span>
            <span className="announcement-item">
              <Sparkles size={13} aria-hidden="true" /> Transparent 100-Pt Eco Score
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <header className="navbar">
        <div className="container navbar-inner">
          {/* Brand logo linking back to the homepage. */}
          <Link to="/" onClick={() => setMenuOpen(false)} aria-label="EcoBasket Home">
            <BrandLogo variant="primary" size="md" showTagline={false} />
          </Link>

          {/* Primary navigation links (collapses into mobile drawer on small screens). */}
          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Home
            </NavLink>

            {/* Shop dropdown button + category links menu. */}
            <div className="nav-dropdown-wrap" ref={dropdownRef}>
              <button
                type="button"
                className={`nav-link ${isShopActive ? 'active' : ''}`}
                onClick={() => setShopOpen((prev) => !prev)}
                aria-expanded={shopOpen}
                aria-haspopup="true"
              >
                Shop{' '}
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  style={{
                    transform: shopOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.18s ease',
                  }}
                />
              </button>

              {shopOpen && (
                <div className="nav-dropdown-menu" role="menu">
                  <Link
                    to="/shop"
                    className="nav-dropdown-item"
                    style={{ fontWeight: 700, color: 'var(--color-forest)' }}
                  >
                    <span>All Sustainable Products</span>
                    <span>&rarr;</span>
                  </Link>
                  <div className="nav-dropdown-divider" />
                  {/* Render one link per database category with its live item count. */}
                  {categories.map((cat) => (
                    <Link
                      key={cat.name}
                      to={`/shop?category=${encodeURIComponent(cat.name)}`}
                      className="nav-dropdown-item"
                    >
                      <span>{cat.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                        {cat.count}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Compare link showing live count pill when at least 1 product is selected. */}
            <NavLink
              to="/compare"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Scale size={15} aria-hidden="true" />
              Compare
              {compareIds.length > 0 && (
                <span className="count-pill tabular-nums">{compareIds.length}</span>
              )}
            </NavLink>

            {/* Track Order directs guests to /login or signed-in users to /orders. */}
            <NavLink
              to={isAuthenticated ? '/orders' : '/login'}
              className={({ isActive }) => `nav-link ${isActive && isAuthenticated ? 'active' : ''}`}
            >
              <Package size={15} aria-hidden="true" />
              Track Order
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              About
            </NavLink>

            {/* Only show the Admin link when the logged-in user has role === 'admin'. */}
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck size={15} aria-hidden="true" />
                Admin
              </NavLink>
            )}

            {/* Mobile Drawer Search & Auth controls (hidden on desktop via CSS). */}
            <div className="mobile-auth-links">
              <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.45rem', width: '100%' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search sustainable products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Search">
                  <Search size={15} />
                </button>
              </form>

              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <User size={16} aria-hidden="true" /> Profile ({user?.name?.split(' ')[0]})
                  </NavLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm"
                    style={{ width: '100%' }}
                  >
                    <LogOut size={15} aria-hidden="true" /> Logout
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                  <Link to="/login" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    Login
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Search Bar */}
          <form className="nav-search-form" onSubmit={handleSearchSubmit}>
            <Search size={15} className="nav-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="nav-search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search sustainable products"
            />
          </form>

          {/* Right Action Controls: Profile/Login, Cart badge, and Mobile Hamburger button. */}
          <div className="nav-actions">
            <div className="desktop-auth-actions">
              {isAuthenticated ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Link to="/profile" className="icon-btn" title={user?.email}>
                    <User size={15} aria-hidden="true" />
                    <span style={{ maxWidth: '82px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.name?.split(' ')[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline btn-sm btn-pill"
                    title="Logout"
                    aria-label="Logout"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="icon-btn">
                  <User size={15} aria-hidden="true" />
                  <span>Login</span>
                </Link>
              )}
            </div>

            <Link to="/cart" className="icon-btn" aria-label="Shopping Cart">
              <ShoppingCart size={16} aria-hidden="true" />
              <span className="hide-mobile">Cart</span>
              <span className="count-pill tabular-nums">{cart.itemCount || 0}</span>
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
