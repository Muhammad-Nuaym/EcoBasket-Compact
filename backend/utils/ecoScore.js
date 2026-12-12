/**
 * Eco Score Rubric & Calculation Utility (backend/utils/ecoScore.js)
 *
 * EcoBasket uses a transparent, 100-point scoring system across four pillars:
 * 1. Material Sustainability (0 - 30 pts): Renewability, recycled content, or organic origin.
 * 2. Reusability & Lifespan (0 - 30 pts): Multi-year reuse vs. short-term compostable replacement.
 * 3. Packaging Impact (0 - 20 pts): Plastic-free, minimal, recycled, or home-compostable packaging.
 * 4. Lifecycle & Production (0 - 20 pts): Low-water usage, biodegradability, and repairability/end-of-life.
 *
 * Note: Scores are self-assessed product attributes for educational comparison and do not
 * represent third-party legal certifications.
 */

// Official rubric metadata returned by GET /api/products/eco-rubric and /api/products/compare
// so AboutPage and ComparePage always display the exact rules used by the backend.
const ECO_SCORE_RUBRIC = [
  {
    key: 'materialScore',
    label: 'Material Sustainability',
    maxScore: 30,
    description: 'Evaluates whether the primary material is renewable, organic, or recycled.',
  },
  {
    key: 'reusabilityScore',
    label: 'Reusability & Lifespan',
    maxScore: 30,
    description: 'Measures how many times or years the item replaces disposable alternatives.',
  },
  {
    key: 'packagingScore',
    label: 'Packaging Impact',
    maxScore: 20,
    description: 'Assesses reduction or elimination of single-use plastic in shipping and retail packaging.',
  },
  {
    key: 'lifecycleScore',
    label: 'Lifecycle & Production',
    maxScore: 20,
    description: 'Considers biodegradability, recyclability at end of life, and low-resource manufacturing.',
  },
];

/**
 * Converts an input to a rounded integer and clamps it between `min` and `max`.
 * If the input is not a valid number (NaN), falls back safely to `min` (0).
 */
const clamp = (value, min, max) => {
  const num = Number(value);
  if (Number.isNaN(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
};

/**
 * Validates and clamps all four pillar scores, then adds them into `ecoScore` (0 to 100).
 * Called automatically by the Product Mongoose `pre('save')` hook in backend/models/Product.js.
 */
const calculateEcoScore = ({
  materialScore = 0,
  reusabilityScore = 0,
  packagingScore = 0,
  lifecycleScore = 0,
}) => {
  const safeMaterial = clamp(materialScore, 0, 30);
  const safeReusability = clamp(reusabilityScore, 0, 30);
  const safePackaging = clamp(packagingScore, 0, 20);
  const safeLifecycle = clamp(lifecycleScore, 0, 20);

  return {
    materialScore: safeMaterial,
    reusabilityScore: safeReusability,
    packagingScore: safePackaging,
    lifecycleScore: safeLifecycle,
    ecoScore: safeMaterial + safeReusability + safePackaging + safeLifecycle,
  };
};

/**
 * Converts a numeric 0–100 Eco Score into a readable grade badge
 * displayed on ProductDetailsPage and ComparePage.
 */
const getEcoGrade = (score) => {
  if (score >= 85) return 'A+ (Exemplary)';
  if (score >= 70) return 'A (High Impact)';
  if (score >= 55) return 'B (Good)';
  return 'C (Standard)';
};

// Export rubric, calculator, and grade helper for models, controllers, and frontend display APIs.
module.exports = {
  ECO_SCORE_RUBRIC,
  calculateEcoScore,
  getEcoGrade,
};
