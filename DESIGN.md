# EcoBasket — Design System Specification

## 1. Three-Layer Token Architecture
- **Primitives:** Brand palette defined in `frontend/src/index.css` `:root`:
  - Forest Green `#174F32` (`--color-forest`)
  - Deep Green `#123B29` (`--color-deep-green`)
  - Sage Green `#8EAA88` (`--color-sage`)
  - Light Sage `#EAF1E6` (`--color-light-sage`)
  - Pale Green `#F1F5EC` (`--color-pale-green`)
  - Warm Cream `#F8F6EF` (`--color-cream`)
  - Soft Beige `#F1EBDD` (`--color-soft-beige`)
  - White `#FFFFFF` (`--color-white`)
  - Dark Charcoal `#242B25` (`--color-charcoal`)
  - Muted Grey `#777F78` (`--color-muted`)
- **Typography:**
  - Display: `'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif`
  - Brand/Subheadings: `'Plus Jakarta Sans', 'Inter', sans-serif`
  - Body/UI: `'Inter', sans-serif` (tabular numerals via `.tabular-nums` for INR prices, Eco Scores, and counts)
- **Homepage Band Alternation (Strict Contrast):**
  1. Announcement Bar: `#123B29`
  2. Navigation Bar: `#FFFFFF`
  3. Hero Section: `#F8F6EF` (Warm Cream)
  4. Shop by Category: `#EAF1E6` (Light Sage)
  5. Featured Products: `#FFFFFF` (White)
  6. Why Choose EcoBasket: `#F1F5EC` (Pale Green)
  7. Green Product Comparison: `#F1EBDD` (Soft Beige)
  8. Sustainable Living: `#EAF1E6` (Light Sage)
  9. Promotional Cards: Forest `#174F32`, Sage `#8EAA88`, Cream `#F8F6EF`
  10. Newsletter: Layered Sage-to-Forest `#174F32` curved ribbon
  11. Footer: Warm Cream `#F8F6EF` with subtle Light Sage `#EAF1E6` bottom organic hill wave
- **Auth Surfaces:**
  - Warm Cream `#F8F6EF` full canvas, subtle left lifestyle backdrop + right botanical leaf accents, centered rounded split card (Deep Forest Green `#123B29` left / White `#FFFFFF` right), curved Light Sage `#EAF1E6` bottom benefits strip.
