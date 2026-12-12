/**
 * SectionDecor: lightweight decorative SVG components used across EcoBasket pages
 * to create curved section dividers and subtle botanical leaf accents without extra image downloads.
 */

/**
 * SectionWaveDivider: draws a curved SVG transition at the top edge of a colored page band.
 * Props:
 * - fill: background color of the section ABOVE the divider so the curve blends seamlessly.
 * - variant ('arch' | 'wave'): selects the SVG curve shape.
 * - flip (boolean): horizontally flips the curve when true.
 */
export const SectionWaveDivider = ({
  fill = '#F8F6EF',
  variant = 'arch',
  flip = false,
}) => {
  const path =
    variant === 'wave'
      ? 'M0,0 L1440,0 L1440,18 C1180,44 820,4 520,26 C280,42 120,22 0,10 Z'
      : 'M0,0 L1440,0 L1440,10 C1060,42 380,42 0,10 Z';

  return (
    <svg
      className={`eb-band-divider ${flip ? 'is-flipped' : ''}`}
      viewBox="0 0 1440 42"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={path} fill={fill} />
    </svg>
  );
};

/**
 * BotanicalSprig: renders a subtle decorative leaf stem along the left or right edge of sections and headers.
 * Props:
 * - side ('left' | 'right'): controls CSS positioning.
 * - tone ('sage' | 'light'): uses dark sage on light backgrounds or translucent white on dark green backgrounds.
 */
export const BotanicalSprig = ({
  side = 'left',
  tone = 'sage',
  className = '',
}) => {
  const leafFill = tone === 'light' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(79, 138, 91, 0.16)';
  const veinStroke = tone === 'light' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(23, 79, 50, 0.22)';

  return (
    <svg
      className={`eb-botanical-sprig eb-sprig-${side} ${className}`.trim()}
      viewBox="0 0 180 280"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M18 262C36 188 74 124 148 34"
        stroke={veinStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Left-facing leaves along the stem */}
      <path
        d="M44 204C18 184 12 150 26 126C52 138 66 168 44 204Z"
        fill={leafFill}
      />
      <path
        d="M72 146C42 128 34 94 48 70C74 82 90 114 72 146Z"
        fill={leafFill}
      />
      <path
        d="M104 92C80 76 76 48 90 26C112 38 122 66 104 92Z"
        fill={leafFill}
      />
      {/* Right-facing leaves along the stem */}
      <path
        d="M54 220C84 214 114 192 126 164C98 158 70 182 54 220Z"
        fill={leafFill}
      />
      <path
        d="M84 158C114 152 146 130 158 100C128 96 100 120 84 158Z"
        fill={leafFill}
      />
      <path
        d="M118 94C142 86 164 66 172 42C148 40 128 62 118 94Z"
        fill={leafFill}
      />
    </svg>
  );
};

/**
 * BotanicalWatermark: large low-opacity outline leaf placed inside dark-green cards (Newsletter, Login, Register).
 */
export const BotanicalWatermark = ({ className = '' }) => {
  return (
    <svg
      className={`eb-watermark ${className}`.trim()}
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M42 246C54 164 114 92 224 44C202 146 144 212 42 246Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M42 246C108 182 162 118 224 44" stroke="currentColor" strokeWidth="1.4" />
      <path d="M98 190L148 186" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M132 152L178 148" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M165 114L200 111" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M114 172L106 122" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M148 136L142 94" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
};
