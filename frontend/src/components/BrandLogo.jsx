/**
 * BrandLogo component: renders the EcoBasket SVG emblem, wordmark, and optional tagline.
 * Props:
 * - variant ('primary' | 'light'): switches text/emblem colors for light vs. dark-green surfaces.
 * - showTagline (boolean): shows or hides the "Shop Eco-Friendly. Live Sustainably." subtitle.
 * - size ('sm' | 'md' | 'lg'): selects the emblem icon dimensions in pixels.
 */
const BrandLogo = ({ variant = 'primary', showTagline = true, size = 'md' }) => {
  // True when rendered on a dark forest-green panel (like LoginPage and RegisterPage).
  const isLight = variant === 'light';

  // Lookup map converting size names into pixel widths/heights.
  const iconSizes = { sm: 32, md: 40, lg: 46 };
  const iconSize = iconSizes[size] || iconSizes.md;

  // Choose foreground colors that maintain readable contrast against the active background.
  const cradleColor = isLight ? '#FFFFFF' : '#174F32';
  const ecoTextColor = isLight ? '#EAF1E6' : '#242B25';
  const basketTextColor = isLight ? '#FFFFFF' : '#174F32';
  const taglineColor = isLight ? '#B8CEB4' : '#6C756D';

  return (
    <span
      className="brand-logo-wrap"
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}
    >
      {/* Inline SVG basket-and-leaf emblem so the logo scales sharply at any screen resolution. */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="brand-emblem-svg"
        style={{ flexShrink: 0 }}
        aria-hidden="true"
      >
        <path
          d="M36 9H17.5C12.2533 9 8 13.2533 8 18.5V29.5C8 34.7467 12.2533 39 17.5 39H34.5C37.6 39 40.25 36.9 41 33.9L41.8 30.8H35.2L34.7 32.3C34.3 33.4 33.3 34 32 34H17.8C15.149 34 13 31.851 13 29.2V18.8C13 16.149 15.149 14 17.8 14H36C37.3807 14 38.5 12.8807 38.5 11.5C38.5 10.1193 37.3807 9 36 9Z"
          fill={cradleColor}
        />
        <path
          d="M17.5 24C17.5 19.6 21.6 17.5 29.8 18.2C33.4 18.5 36.2 19.5 38 21.1C35.8 25.9 31.3 28.5 24.6 28.5C20.2 28.5 17.5 26.8 17.5 24Z"
          fill="#8EAA88"
        />
        <path
          d="M19.5 24.1C23.5 23.6 27.9 22.8 32.5 21.2"
          stroke="#123B29"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark and optional tagline stacked beside the emblem. */}
      <span
        className="brand-text-wrap"
        style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}
      >
        <span
          className="brand-wordmark"
          style={{ fontFamily: 'var(--font-brand)', fontSize: '1.25rem', letterSpacing: '-0.02em' }}
        >
          <span style={{ fontWeight: 600, color: ecoTextColor }}>Eco</span>
          <span style={{ fontWeight: 800, color: basketTextColor }}>Basket</span>
        </span>
        {showTagline && (
          <span
            className="brand-subtitle"
            style={{ color: taglineColor, fontSize: '0.72rem', fontWeight: 500, marginTop: '0.15rem' }}
          >
            Shop Eco-Friendly. Live Sustainably.
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
