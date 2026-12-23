/*
  Image wrapper that switches to a local fallback photo if an image URL is missing or broken.

  | Hook     | Purpose |
  | useState | Tracks which image URL failed so new URLs can still load normally. |
*/
import { useState } from 'react';

const FALLBACK_IMAGE = '/images/cotton-tote.jpg';

const SafeImage = ({ src, alt, className, style, loading = 'lazy' }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolvedSrc = !src || failedSrc === src ? FALLBACK_IMAGE : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt || 'EcoBasket sustainable product'}
      className={className}
      style={style}
      loading={loading}
      onError={() => {
        // Save the broken URL once to avoid an infinite error loop.
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        }
      }}
    />
  );
};

export default SafeImage;
