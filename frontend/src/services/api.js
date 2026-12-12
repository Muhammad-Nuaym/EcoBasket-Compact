// Import Axios, our HTTP client library used to communicate with the Express REST API.
import axios from 'axios';

// Read the backend API base URL from Vite's environment variables (VITE_API_URL in .env or Vercel settings).
// Trim extra whitespace and remove any trailing '/' so paths like '/products' append cleanly.
const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
// Warn in production builds if VITE_API_URL was forgotten, since localhost will not work for deployed users.
if (import.meta.env.PROD && !rawApiUrl) {
  console.warn('VITE_API_URL is not configured; falling back to http://localhost:5000/api');
}
// Use the configured URL (for example, Render in production) or default to local Express server on port 5000.
const API_BASE_URL = rawApiUrl || 'http://localhost:5000/api';

// Create one shared Axios instance so every request uses the same baseURL and JSON Content-Type header.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Axios request interceptor: runs automatically before every outgoing HTTP request leaves the browser.
// Reads the saved JWT from localStorage and attaches it as `Authorization: Bearer <token>`
// so backend `protect` middleware (backend/middleware/authMiddleware.js) can authenticate the user.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ecobasket_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Authentication endpoints connected to backend/routes/authRoutes.js.
export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getProfile: () => api.get('/auth/profile'),
};

// Product catalogue, comparison, rubric, and admin product CRUD endpoints (backend/routes/productRoutes.js).
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getCategories: () => api.get('/products/categories'),
  getById: (id) => api.get(`/products/${id}`),
  // Join product ID array into comma-separated `?ids=id1,id2` query format expected by compareProducts().
  compare: (ids) => api.get('/products/compare', { params: { ids: ids.join(',') } }),
  getEcoRubric: () => api.get('/products/eco-rubric'),
  create: (payload) => api.post('/products', payload),
  update: (id, payload) => api.put(`/products/${id}`, payload),
  remove: (id) => api.delete(`/products/${id}`),
};

// Shopping cart endpoints for signed-in users (backend/routes/cartRoutes.js).
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1) => api.post('/cart', { productId, quantity }),
  update: (productId, quantity) => api.put(`/cart/${productId}`, { quantity }),
  remove: (productId) => api.delete(`/cart/${productId}`),
  clear: () => api.delete('/cart'),
};

// Order placement, tracking, and admin fulfillment/payment update endpoints (backend/routes/orderRoutes.js).
export const orderAPI = {
  create: (payload) => api.post('/orders', payload),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getAllAdmin: (status) => api.get('/orders', { params: status ? { status } : {} }),
  updateStatus: (id, status, note) => api.patch(`/orders/${id}/status`, { status, note }),
  updatePaymentStatus: (id, paymentStatus, note) =>
    api.patch(`/orders/${id}/payment-status`, { paymentStatus, note }),
};

// Admin dashboard analytics endpoint (backend/routes/adminRoutes.js).
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
};

// Public newsletter signup endpoint (backend/routes/newsletterRoutes.js).
export const newsletterAPI = {
  subscribe: (email) => api.post('/newsletter', { email }),
};

export default api;
