/*
  Handles product browsing, filtering, Eco Score rubric, and admin CRUD actions.

  | Package / Module   | Purpose |
  | Product            | Reads, creates, updates, and deletes products in MongoDB. |
  | PRODUCT_CATEGORIES | Provides the fixed list of 8 allowed categories. |
  | ECO_SCORE_RUBRIC   | Returns the Eco Score breakdown shown on the About page. |
  | getEcoGrade        | Converts a product's Eco Score into a letter grade label. |
*/
const Product = require('../models/Product');
const { PRODUCT_CATEGORIES } = require('../models/Product');
const { ECO_SCORE_RUBRIC, getEcoGrade } = require('../utils/ecoScore');

// Maps sort query values to MongoDB sort directions (1 = ascending, -1 = descending).
const SORT_OPTIONS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  eco_desc: { ecoScore: -1 },
  rating_desc: { rating: -1 },
  name_asc: { name: 1 },
};

// Convert sustainability tags from an array or comma-separated string into a clean array.
const parseCharacteristics = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

// Return products filtered and sorted by query parameters (GET /api/products).
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      minEcoScore,
      featured,
      inStock,
      sort,
    } = req.query;

    // Build a dynamic MongoDB filter from whichever query params are supplied.
    const filter = {};

    // Match the search term case-insensitively across five product fields.
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { material: regex },
        { ecoBadge: regex },
        { category: regex },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    // Apply optional minimum and maximum price bounds.
    const hasMinPrice = minPrice !== undefined && minPrice !== '';
    const hasMaxPrice = maxPrice !== undefined && maxPrice !== '';
    if (hasMinPrice || hasMaxPrice) {
      filter.price = {};
      if (hasMinPrice) filter.price.$gte = Number(minPrice);
      if (hasMaxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (minEcoScore !== undefined && minEcoScore !== '') {
      filter.ecoScore = { $gte: Number(minEcoScore) };
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const sortOption = SORT_OPTIONS[sort] || { featured: -1, createdAt: -1 };
    const products = await Product.find(filter).sort(sortOption);

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// Return all 8 categories along with live product counts (GET /api/products/categories).
const getCategories = async (req, res, next) => {
  try {
    const products = await Product.find().select('category');
    const countMap = {};
    products.forEach((item) => {
      countMap[item.category] = (countMap[item.category] || 0) + 1;
    });

    const categories = PRODUCT_CATEGORIES.map((name) => ({
      name,
      count: countMap[name] || 0,
    }));

    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// Return the 100-point Eco Score rubric (GET /api/products/eco-rubric).
const getEcoRubric = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      totalMaxScore: 100,
      rubric: ECO_SCORE_RUBRIC,
    },
  });
};

// Return a single product with its computed Eco Grade (GET /api/products/:id).
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...product.toObject(),
        ecoGrade: getEcoGrade(product.ecoScore),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Create a new product as an admin (POST /api/products).
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image,
      stock,
      rating,
      numReviews,
      featured,
      ecoBadge,
      material,
      reusability,
      packagingType,
      sustainabilityCharacteristics,
      materialScore,
      reusabilityScore,
      packagingScore,
      lifecycleScore,
    } = req.body;

    if (!name || !description || price === undefined || !category || !image || !material || !reusability || !packagingType) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required product and sustainability fields.',
      });
    }

    const characteristicsArray = parseCharacteristics(sustainabilityCharacteristics);

    // Product pre-save hook automatically calculates ecoScore from the four pillars.
    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      image,
      stock: Number(stock ?? 0),
      rating: rating !== undefined ? Number(rating) : 4.5,
      numReviews: numReviews !== undefined ? Number(numReviews) : 0,
      featured: Boolean(featured),
      ecoBadge: ecoBadge || 'Eco-Friendly',
      material,
      reusability,
      packagingType,
      sustainabilityCharacteristics: characteristicsArray,
      materialScore: materialScore !== undefined ? Number(materialScore) : 22,
      reusabilityScore: reusabilityScore !== undefined ? Number(reusabilityScore) : 22,
      packagingScore: packagingScore !== undefined ? Number(packagingScore) : 16,
      lifecycleScore: lifecycleScore !== undefined ? Number(lifecycleScore) : 16,
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// Update an existing product or its stock count as an admin (PUT /api/products/:id).
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Update only approved fields that were included in the request body.
    const updatableFields = [
      'name',
      'description',
      'price',
      'category',
      'image',
      'stock',
      'rating',
      'numReviews',
      'featured',
      'ecoBadge',
      'material',
      'reusability',
      'packagingType',
      'materialScore',
      'reusabilityScore',
      'packagingScore',
      'lifecycleScore',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.sustainabilityCharacteristics !== undefined) {
      product.sustainabilityCharacteristics = parseCharacteristics(
        req.body.sustainabilityCharacteristics
      );
    }

    // Call save() so the pre-save hook recalculates ecoScore if any pillar changed.
    const updatedProduct = await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a product by ID as an admin (DELETE /api/products/:id).
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getCategories,
  getEcoRubric,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
