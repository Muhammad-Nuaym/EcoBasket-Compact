// Import useState to remember if a particular image URL failed to load in the browser.
import { useState } from 'react';

// Local backup photo displayed whenever a product image URL is missing or returns a 404 error.
const FALLBACK_IMAGE = '/images/cotton-tote.jpg';

/**
 * SafeImage component: renders a standard <img> tag with automatic fallback protection
 * so broken external URLs (for example, added by an admin) never leave ugly broken-image icons.
 */
const SafeImage = ({ src, alt, className, style, loading = 'lazy' }) => {
  // Store the src string that failed rather than a boolean so changing `src` resets cleanly.
  const [failedSrc, setFailedSrc] = useState(null);
  // Use the fallback image if src is empty or matches the URL that already failed.
  const resolvedSrc = !src || failedSrc === src ? FALLBACK_IMAGE : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt || 'EcoBasket sustainable product'}
      className={className}
      style={style}
      loading={loading}
      onError={() => {
        // Record the failing src so React re-renders once with FALLBACK_IMAGE (guard avoids infinite error loops).
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        }
      }}
    />
  );
};

export default SafeImage;
