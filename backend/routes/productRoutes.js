/*
  Routes for product endpoints (mounted at /api/products).

  | Package / Module   | Purpose |
  | express            | Creates the modular route handler. |
  | productController  | Handles product listing, rubric, details, and admin CRUD. |
  | protect, adminOnly | Restricts create, update, and delete routes to admins. |
*/
const express = require('express');
const router = express.Router();
const {
  getProducts,
  getCategories,
  getEcoRubric,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public routes; keep named paths before /:id so they are not treated as product IDs.
router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/eco-rubric', getEcoRubric);
router.get('/:id', getProductById);

// Admin-only product management routes.
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
