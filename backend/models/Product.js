// Import Mongoose to define the Product schema and interact with the "products" collection in MongoDB.
const mongoose = require('mongoose');
// Import our 4-pillar Eco Score calculator from backend/utils/ecoScore.js.
const { calculateEcoScore } = require('../utils/ecoScore');

// Fixed list of the 8 sustainable categories supported across the storefront, seed script, and admin dashboard.
const PRODUCT_CATEGORIES = [
  'Personal Care',
  'Reusable Drinkware',
  'Bags & Accessories',
  'Sustainable Clothing',
  'Indoor Plants',
  'Organic Food',
  'Recycled Goods',
  'Household Products',
];

// Schema describing each product's storefront details, inventory, sustainability metadata, and Eco Score breakdown.
const productSchema = new mongoose.Schema(
  {
    // Product title shown on cards, details page, cart, and comparison table.
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    // Detailed product description shown on ProductDetailsPage.
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    // Selling price in Indian Rupees (INR); cannot be negative.
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    // Category restricted via `enum` to the 8 valid values in PRODUCT_CATEGORIES.
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Invalid product category',
      },
    },
    // Relative path (for example, '/images/steel-bottle.jpg') or external URL to the product image.
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
      trim: true,
    },
    // Available inventory count; checked when adding to cart and decremented when an order is placed.
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    // Average product rating (0 to 5) and review count displayed on cards when numReviews > 0.
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    // When true, this product is eligible for the Homepage "Featured Products" section.
    featured: {
      type: Boolean,
      default: false,
    },
    // Short highlight tag displayed on product cards (for example, 'Plastic-Free' or 'Home Compostable').
    ecoBadge: {
      type: String,
      default: 'Eco-Friendly',
      trim: true,
    },
    // Descriptive sustainability attributes displayed on ProductDetailsPage and ComparePage.
    material: {
      type: String,
      required: [true, 'Primary material is required'],
      trim: true,
    },
    reusability: {
      type: String,
      required: [true, 'Reusability detail is required'],
      trim: true,
    },
    packagingType: {
      type: String,
      required: [true, 'Packaging type is required'],
      trim: true,
    },
    // Bullet-point sustainability highlights rendered as chips/lists on product detail and comparison views.
    sustainabilityCharacteristics: {
      type: [String],
      default: [],
    },
    // Four individual Eco Score pillars stored in MongoDB so the rubric breakdown stays transparent.
    materialScore: {
      type: Number,
      default: 20,
      min: 0,
      max: 30,
    },
    reusabilityScore: {
      type: Number,
      default: 20,
      min: 0,
      max: 30,
    },
    packagingScore: {
      type: Number,
      default: 15,
      min: 0,
      max: 20,
    },
    lifecycleScore: {
      type: Number,
      default: 15,
      min: 0,
      max: 20,
    },
    // Combined total score (0–100) computed automatically in the pre-save hook below.
    ecoScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
  },
  {
    // Automatically track when each product was created and last updated.
    timestamps: true,
  }
);

// Mongoose pre-save hook: runs before every Product.create() or product.save().
// Clamps each pillar score to its legal range and sums all four into `ecoScore` (0–100),
// ensuring total Eco Score is always consistent with its four pillars.
productSchema.pre('save', function computeEcoScore() {
  const scores = calculateEcoScore({
    materialScore: this.materialScore,
    reusabilityScore: this.reusabilityScore,
    packagingScore: this.packagingScore,
    lifecycleScore: this.lifecycleScore,
  });

  // Write the sanitized pillar values and total back onto the document before MongoDB saves it.
  this.materialScore = scores.materialScore;
  this.reusabilityScore = scores.reusabilityScore;
  this.packagingScore = scores.packagingScore;
  this.lifecycleScore = scores.lifecycleScore;
  this.ecoScore = scores.ecoScore;
});

// Export the Product model and the allowed categories list for reuse in controllers.
module.exports = mongoose.model('Product', productSchema);
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
