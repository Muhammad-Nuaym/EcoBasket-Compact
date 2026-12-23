/*
  100-point Eco Score rubric, calculator, and grade helper.

  | Export            | Purpose |
  | ECO_SCORE_RUBRIC  | Stores the four scoring categories shown on the About page. |
  | calculateEcoScore | Clamps each pillar score and sums them into `ecoScore`. |
  | getEcoGrade       | Converts a numeric Eco Score into a letter grade label. |
*/

// Four sustainability pillars totaling 100 points.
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

// Round a value and keep it within the given min and max range.
const clamp = (value, min, max) => {
  const num = Number(value);
  if (Number.isNaN(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
};

// Clamp all four pillar scores and return them with their combined total.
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

// Convert a 0-100 Eco Score into a readable grade badge.
const getEcoGrade = (score) => {
  if (score >= 85) return 'A+ (Exemplary)';
  if (score >= 70) return 'A (High Impact)';
  if (score >= 55) return 'B (Good)';
  return 'C (Standard)';
};

module.exports = {
  ECO_SCORE_RUBRIC,
  calculateEcoScore,
  getEcoGrade,
};
