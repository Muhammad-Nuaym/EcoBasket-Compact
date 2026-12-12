// Import React Router's Link so footer navigation stays inside the SPA without full page reloads.
import { Link } from 'react-router-dom';
// Import contact and COD shield icons from lucide-react.
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
// Import the reusable brand logo and decorative leaf sprigs.
import BrandLogo from './BrandLogo';
import { BotanicalSprig } from './SectionDecor';

// Compute the current year dynamically so the copyright line never becomes outdated.
const CURRENT_YEAR = new Date().getFullYear();

/**
 * Footer component: displayed at the bottom of every page via App.jsx.
 * Provides brand summary, social links, category shortcuts, customer support links, and contact details.
 */
const Footer = () => {
  return (
    <footer className="footer">
      {/* Decorative curved light-sage hill silhouette behind the footer columns. */}
      <svg
        className="footer-sage-hill"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,78 C310,18 610,118 960,64 C1180,30 1340,56 1440,86 L1440,140 L0,140 Z"
          fill="#EAF1E6"
        />
      </svg>

      <BotanicalSprig side="left" />
      <BotanicalSprig side="right" />

      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand identity, mission summary, and external social buttons. */}
          <div>
            <Link to="/" style={{ display: 'inline-flex', marginBottom: '0.85rem' }} aria-label="EcoBasket Home">
              <BrandLogo variant="primary" size="md" />
            </Link>
            <p style={{ color: 'var(--color-charcoal-soft)', fontSize: '0.88rem', maxWidth: '300px', lineHeight: 1.65 }}>
              Thoughtfully curated plastic-free, reusable, and sustainably crafted essentials scored on our
              open 100-point Eco Score rubric.
            </p>

            <div className="footer-social-row" aria-label="Social media">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="EcoBasket on Instagram"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="EcoBasket on YouTube"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="EcoBasket on LinkedIn"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick links to main storefront routes. */}
          <div>
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/shop">Shop All Products</Link></li>
              <li><Link to="/compare">Compare Products</Link></li>
              <li><Link to="/orders">Track Order</Link></li>
              <li><Link to="/about">About EcoBasket</Link></li>
            </ul>
          </div>

          {/* Column 3: Direct category filter links using URL query strings read by ShopPage. */}
          <div>
            <h4>Shopping</h4>
            <ul className="footer-links">
              <li><Link to="/shop?category=Personal%20Care">Personal Care</Link></li>
              <li><Link to="/shop?category=Reusable%20Drinkware">Reusable Drinkware</Link></li>
              <li><Link to="/shop?category=Bags%20%26%20Accessories">Bags &amp; Accessories</Link></li>
              <li><Link to="/shop?category=Sustainable%20Clothing">Sustainable Clothing</Link></li>
              <li><Link to="/shop?category=Indoor%20Plants">Indoor Plants</Link></li>
              <li><Link to="/shop?category=Organic%20Food">Organic Food</Link></li>
            </ul>
          </div>

          {/* Column 4: Customer account and policy links. */}
          <div>
            <h4>Support</h4>
            <ul className="footer-links">
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/login">Customer Login</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Column 5: Contact details and Cash on Delivery notice. */}
          <div>
            <h4>Contact Us</h4>
            <ul className="footer-links">
              <li>
                <a
                  href="mailto:support@ecobasket.example"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Mail size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span>support@ecobasket.example</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919876543210"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <Phone size={14} color="var(--color-forest)" aria-hidden="true" />
                  <span className="tabular-nums">+91 98765 43210</span>
                </a>
              </li>
              <li style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={14} color="var(--color-forest)" aria-hidden="true" />
                <span>Bengaluru, India</span>
              </li>
              <li
                style={{
                  marginTop: '0.35rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--color-forest)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <ShieldCheck size={14} aria-hidden="true" /> Cash on Delivery (COD)
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright bar. */}
        <div className="footer-bottom">
          <span>&copy; {CURRENT_YEAR} EcoBasket. Shop Eco-Friendly. Live Sustainably.</span>
          <span>Plastic-Free Packaging &middot; Transparent 100-Point Eco Score</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
