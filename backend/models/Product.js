/*
  Mongoose Product model with sustainability fields and automatic Eco Score calculation.

  | Package / Module  | Purpose |
  | mongoose          | Defines the Product schema and interacts with MongoDB. |
  | calculateEcoScore | Clamps and sums the four Eco Score pillars before saving. |
*/
const mongoose = require('mongoose');
const { calculateEcoScore } = require('../utils/ecoScore');

// Fixed list of the 8 allowed product categories.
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

// Schema for product details, stock, sustainability attributes, and Eco Score breakdown.
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Invalid product category',
      },
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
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
    featured: {
      type: Boolean,
      default: false,
    },
    ecoBadge: {
      type: String,
      default: 'Eco-Friendly',
      trim: true,
    },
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
    sustainabilityCharacteristics: {
      type: [String],
      default: [],
    },
    // Individual Eco Score pillars stored separately for transparent display.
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
    ecoScore: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically validate the four pillar scores and recalculate ecoScore before saving.
productSchema.pre('save', function computeEcoScore() {
  const scores = calculateEcoScore({
    materialScore: this.materialScore,
    reusabilityScore: this.reusabilityScore,
    packagingScore: this.packagingScore,
    lifecycleScore: this.lifecycleScore,
  });

  this.materialScore = scores.materialScore;
  this.reusabilityScore = scores.reusabilityScore;
  this.packagingScore = scores.packagingScore;
  this.lifecycleScore = scores.lifecycleScore;
  this.ecoScore = scores.ecoScore;
});

module.exports = mongoose.model('Product', productSchema);
module.exports.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
