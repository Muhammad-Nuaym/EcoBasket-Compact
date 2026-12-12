// Import the Product Mongoose model to read, filter, create, update, and delete products in MongoDB.
const Product = require('../models/Product');
// Import the fixed list of 8 sustainable category names defined in Product.js.
const { PRODUCT_CATEGORIES } = require('../models/Product');
// Import the documented Eco Score rubric and grade helper from backend/utils/ecoScore.js.
const { ECO_SCORE_RUBRIC, getEcoGrade } = require('../utils/ecoScore');

// Lookup table mapping query-string sort keywords (from ShopPage.jsx) to MongoDB `.sort()` objects.
// 1 = ascending order, -1 = descending order.
const SORT_OPTIONS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  eco_desc: { ecoScore: -1 },
  rating_desc: { rating: -1 },
  name_asc: { name: 1 },
};

/**
 * Converts sustainability characteristics into a clean array of strings.
 * Parameter `value`: either an array (from API JSON) or a comma-separated string (from the Admin form).
 * Return value: an array of trimmed, non-empty strings.
 */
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

/**
 * @desc    Get all products with optional search, category, price, ecoScore, stock filtering, and sorting
 * @route   GET /api/products
 * @access  Public (used by HomePage, ShopPage, ComparePage, and AdminDashboardPage)
 */
const getProducts = async (req, res, next) => {
  try {
    // Read optional URL query parameters (e.g., /api/products?category=Indoor+Plants&sort=eco_desc).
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

    // Build a single MongoDB filter object dynamically based on whichever parameters the user supplied.
    const filter = {};

    // If a search keyword is provided, match it case-insensitively ('i') across 5 text fields using $or.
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

    // Filter by exact category name unless 'All' is selected.
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Apply minimum and/or maximum price filters using MongoDB comparison operators ($gte / $lte).
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Filter for products whose Eco Score is at least minEcoScore.
    if (minEcoScore !== undefined && minEcoScore !== '') {
      filter.ecoScore = { $gte: Number(minEcoScore) };
    }

    // Filter for homepage featured products when ?featured=true.
    if (featured === 'true') {
      filter.featured = true;
    }

    // Filter for available inventory (stock > 0) when ?inStock=true.
    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    // Pick the requested MongoDB sort rule, or default to featured products first and newest next.
    const sortOption = SORT_OPTIONS[sort] || { featured: -1, createdAt: -1 };

    // Execute the MongoDB query and sort the matching products.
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

/**
 * @desc    Get all 8 categories along with live product counts in each category
 * @route   GET /api/products/categories
 * @access  Public (used by Navbar dropdown, HomePage category grid, and ShopPage sidebar)
 */
const getCategories = async (req, res, next) => {
  try {
    // Use a MongoDB aggregation pipeline ($group) to count how many products exist per category.
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    // Convert the aggregation array into a fast lookup object like { "Personal Care": 2, ... }.
    const countMap = {};
    counts.forEach((entry) => {
      countMap[entry._id] = entry.count;
    });

    // Return all 8 official categories in consistent order, using 0 if any category currently has no items.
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

/**
 * @desc    Compare 2 to 4 products side by side with Eco Score breakdown and highlights
 * @route   GET /api/products/compare?ids=id1,id2,id3
 * @access  Public (used by ComparePage.jsx)
 */
const compareProducts = async (req, res, next) => {
  try {
    const { ids } = req.query;

    // Require the ?ids= query parameter before splitting.
    if (!ids || !ids.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least 2 product IDs using ?ids=id1,id2',
      });
    }

    // Split comma-separated IDs, trim spaces, and drop empty strings.
    const idList = ids
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);

    // Comparison requires at least 2 products and caps at 4 so the table remains readable.
    if (idList.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least 2 products to compare.',
      });
    }

    if (idList.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'You can compare up to 4 products at a time.',
      });
    }

    // Fetch all requested products in one MongoDB query using the $in operator.
    const products = await Product.find({ _id: { $in: idList } });

    // Confirm at least 2 valid products were actually found in MongoDB.
    if (products.length < 2) {
      return res.status(404).json({
        success: false,
        message: 'Could not find enough matching products to compare.',
      });
    }

    // Keep columns in the exact order the user selected them and attach a readable ecoGrade label.
    const orderedProducts = idList
      .map((id) => products.find((p) => p._id.toString() === id))
      .filter(Boolean)
      .map((product) => ({
        ...product.toObject(),
        ecoGrade: getEcoGrade(product.ecoScore),
      }));

    // Compute comparison highlights so ComparePage can badge "Top Eco Score" and "Best Value".
    const highestEcoScore = Math.max(...orderedProducts.map((p) => p.ecoScore));
    const lowestPrice = Math.min(...orderedProducts.map((p) => p.price));

    return res.status(200).json({
      success: true,
      data: {
        products: orderedProducts,
        highlights: {
          highestEcoScore,
          lowestPrice,
        },
        rubric: ECO_SCORE_RUBRIC,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Return documented 100-point Eco Score rubric
 * @route   GET /api/products/eco-rubric
 * @access  Public (used by ComparePage and AboutPage)
 */
const getEcoRubric = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      totalMaxScore: 100,
      rubric: ECO_SCORE_RUBRIC,
    },
  });
};

/**
 * @desc    Get single product details by MongoDB ID
 * @route   GET /api/products/:id
 * @access  Public (used by ProductDetailsPage.jsx)
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    // Return 404 if no product exists with that ID.
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Return the product fields along with the computed Eco Grade string.
    return res.status(200).json({
      success: true,
      data: {
        ...product.toObject(),
        ecoGrade: getEcoGrade(product.ecoScore),
      },
    });
  } catch (error) {
    // Invalid ObjectId formats trigger Mongoose CastError and are handled by errorMiddleware.js.
    next(error);
  }
};

/**
 * @desc    Create a new sustainable product
 * @route   POST /api/products
 * @access  Private/Admin (protected by `protect` + `adminOnly` in productRoutes.js)
 */
const createProduct = async (req, res, next) => {
  try {
    // Destructure all product, inventory, and sustainability fields submitted by the Admin form.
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

    // Validate required product and sustainability fields before calling Product.create().
    if (!name || !description || price === undefined || !category || !image || !material || !reusability || !packagingType) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required product and sustainability fields.',
      });
    }

    // Normalize sustainability tags whether submitted as an array or comma-separated text.
    const characteristicsArray = parseCharacteristics(sustainabilityCharacteristics);

    // Insert the new product in MongoDB; Product.js pre('save') hook automatically computes `ecoScore`.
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

/**
 * @desc    Update an existing product or adjust its inventory
 * @route   PUT /api/products/:id
 * @access  Private/Admin (used by AdminDashboardPage edit form and +/- stock buttons)
 */
const updateProduct = async (req, res, next) => {
  try {
    // Load the existing product first so we can update only the fields sent in req.body.
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Whitelist of fields allowed to be updated (prevents unexpected fields from being written).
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

    // Copy over only fields that were explicitly included in the request body.
    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    // Parse sustainabilityCharacteristics separately if provided.
    if (req.body.sustainabilityCharacteristics !== undefined) {
      product.sustainabilityCharacteristics = parseCharacteristics(
        req.body.sustainabilityCharacteristics
      );
    }

    // Use `.save()` instead of `findByIdAndUpdate` so the Product pre('save') hook
    // automatically recalculates the 4-pillar Eco Score whenever scores change.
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

/**
 * @desc    Delete a product from the catalogue
 * @route   DELETE /api/products/:id
 * @access  Private/Admin (used by AdminDashboardPage delete button)
 */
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

// Export all product handlers for backend/routes/productRoutes.js.
module.exports = {
  getProducts,
  getCategories,
  compareProducts,
  getEcoRubric,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
