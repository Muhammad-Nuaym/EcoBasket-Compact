// Import Express and create a modular Router for product endpoints (mounted at /api/products in server.js).
const express = require('express');
const router = express.Router();
// Import product browsing, comparison, rubric, and admin CRUD handlers from productController.js.
const {
  getProducts,
  getCategories,
  compareProducts,
  getEcoRubric,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
// Import authentication and admin role-check middleware from authMiddleware.js.
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public GET routes for storefront browsing and comparison.
// IMPORTANT: Static named paths (/categories, /compare, /eco-rubric) must come BEFORE '/:id',
// otherwise Express would treat words like "categories" or "compare" as a product ID parameter.
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/compare', compareProducts);
router.get('/eco-rubric', getEcoRubric);
router.get('/:id', getProductById);

// Admin-only routes: `protect` verifies the JWT first, then `adminOnly` checks role === 'admin'.
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

// Export the router so backend/server.js can mount it under /api/products.
module.exports = router;
