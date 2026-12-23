/*
  Sticky navigation bar with search, category dropdown, auth controls, and live cart badge.

  | Package / Hook | Purpose |
  | useState       | Tracks dropdown, mobile menu, categories, and search input. |
  | useEffect      | Loads categories on mount and listens for outside clicks. |
  | useRef         | References the Shop dropdown to detect outside clicks. |
  | react-router   | Handles navigation links, active state, and search redirects. |
  | useAuth        | Shows login, profile, logout, and Admin link based on role. |
  | useCart        | Displays the live cart item count badge. |
  | productAPI     | Fetches category names and counts from the backend. |
*/
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Leaf,
  ShoppingCart,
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
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productAPI } from '../services/api';
import BrandLogo from './BrandLogo';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Load live category counts once when the navbar mounts.
  useEffect(() => {
    productAPI
      .getCategories()
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  // Close the Shop dropdown and mobile menu.
  const closeMenus = () => {
    setShopOpen(false);
    setMenuOpen(false);
  };

  // Close the Shop dropdown when the user clicks outside it.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShopOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Log the user out and navigate back to the home page.
  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  // Redirect to the Shop page with the entered search query.
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMenuOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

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
          <nav
            className={`nav-links ${menuOpen ? 'open' : ''}`}
            aria-label="Main navigation"
            onClick={(e) => {
              if (e.target.closest('a')) closeMenus();
            }}
          >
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

            {/* Only display the Admin link for administrator accounts. */}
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
