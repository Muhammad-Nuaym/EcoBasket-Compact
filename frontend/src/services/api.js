/*
  Central Axios client and API helper functions for the backend REST API.

  | Package / Export | Purpose |
  | axios            | Sends HTTP requests from React to the Express backend. |
  | authAPI          | Calls register, login, and profile endpoints. |
  | productAPI       | Calls product listing, rubric, details, and admin CRUD endpoints. |
  | cartAPI          | Calls database cart endpoints for signed-in users. |
  | orderAPI         | Calls order placement, tracking, and admin update endpoints. |
  | adminAPI         | Fetches admin dashboard statistics. |
*/
import axios from 'axios';

// Read VITE_API_URL from environment settings and remove any trailing slash.
const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
if (import.meta.env.PROD && !rawApiUrl) {
  console.warn('VITE_API_URL is not configured; falling back to http://localhost:5000/api');
}
const API_BASE_URL = rawApiUrl || 'http://localhost:5000/api';

// Create a shared Axios instance with the backend base URL and JSON header.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach the saved JWT token to every outgoing request if logged in.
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

// Authentication endpoints (/api/auth).
export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getProfile: () => api.get('/auth/profile'),
};

// Product catalogue and admin CRUD endpoints (/api/products).
export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getCategories: () => api.get('/products/categories'),
  getById: (id) => api.get(`/products/${id}`),
  getEcoRubric: () => api.get('/products/eco-rubric'),
  create: (payload) => api.post('/products', payload),
  update: (id, payload) => api.put(`/products/${id}`, payload),
  remove: (id) => api.delete(`/products/${id}`),
};

// Shopping cart endpoints for logged-in users (/api/cart).
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (productId, quantity = 1) => api.post('/cart', { productId, quantity }),
  update: (productId, quantity) => api.put(`/cart/${productId}`, { quantity }),
  remove: (productId) => api.delete(`/cart/${productId}`),
  clear: () => api.delete('/cart'),
};

// Order placement, tracking, and admin update endpoints (/api/orders).
export const orderAPI = {
  create: (payload) => api.post('/orders', payload),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getAllAdmin: (status) => api.get('/orders', { params: status ? { status } : {} }),
  updateStatus: (id, status, note) => api.patch(`/orders/${id}/status`, { status, note }),
  updatePaymentStatus: (id, paymentStatus, note) =>
    api.patch(`/orders/${id}/payment-status`, { paymentStatus, note }),
};

// Admin analytics endpoint (/api/admin).
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
};

export default api;
