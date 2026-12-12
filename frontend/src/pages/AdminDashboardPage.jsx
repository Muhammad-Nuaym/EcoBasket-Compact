// Import React hooks for managing admin tabs, API refreshes, product form state, and search filters.
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Users,
  ShoppingBag,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  IndianRupee,
  Search,
} from 'lucide-react';
// Import admin, product, and order API helpers from frontend/src/services/api.js.
import { adminAPI, productAPI, orderAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import BrandLogo from '../components/BrandLogo';
import { BotanicalSprig } from '../components/SectionDecor';

// Fixed list of the 8 valid product categories matching Product.js on the backend.
const CATEGORIES = [
  'Personal Care',
  'Reusable Drinkware',
  'Bags & Accessories',
  'Sustainable Clothing',
  'Indoor Plants',
  'Organic Food',
  'Recycled Goods',
  'Household Products',
];

// Order status and COD payment status options matching Order.js enums.
const ORDER_STATUSES = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
const PAYMENT_STATUSES = ['Pending', 'Paid'];

// Blank default object used to reset the product form whenever opening "Add New Product".
const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Personal Care',
  image: '/images/bamboo-toothbrush.jpg',
  stock: 20,
  ecoBadge: 'Plastic-Free',
  featured: false,
  material: '',
  reusability: '',
  packagingType: '',
  sustainabilityCharacteristics: '',
  materialScore: 25,
  reusabilityScore: 24,
  packagingScore: 17,
  lifecycleScore: 17,
};

/**
 * AdminDashboardPage component (`/admin`, admin-only protected route):
 * Provides three workspace tabs:
 * 1. Overview & Analytics (summary metrics, order status counts, low-stock alerts, recent orders).
 * 2. Products & Inventory (create, edit, delete products, quick stock adjustments, live Eco Score preview).
 * 3. Customer Orders (filter by status, update fulfillment status, mark COD cash collected).
 */
const AdminDashboardPage = () => {
  const { showToast } = useToast();

  // Active dashboard tab ('overview' | 'products' | 'orders').
  const [activeTab, setActiveTab] = useState('overview');
  // Dashboard analytics object returned by GET /api/admin/stats.
  const [stats, setStats] = useState(null);
  // Full catalogue list and filtered orders list.
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [productSearch, setProductSearch] = useState('');

  // Loading indicator for initial fetch + Add/Edit product form modal/card state.
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  // When editingId is null, submitting creates a new product; when set to an ID, submitting updates that product.
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  /**
   * Fetches admin stats, all products, and orders (filtered by orderStatusFilter) in parallel.
   * Wrapped in useCallback so mutating actions (save, delete, status change) can call it cleanly to refresh data.
   */
  const fetchAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, ordersRes] = await Promise.all([
        adminAPI.getStats(),
        productAPI.getAll({}),
        orderAPI.getAllAdmin(orderStatusFilter),
      ]);
      setStats(statsRes.data.data);
      setProducts(prodRes.data.data);
      setOrders(ordersRes.data.data);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [orderStatusFilter, showToast]);

  // Load admin data on mount and whenever `orderStatusFilter` changes.
  useEffect(() => {
    fetchAllAdminData();
  }, [fetchAllAdminData]);

  // Update the matching field in `formData`; checkboxes read `checked` while text/number inputs read `value`.
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Open the product form in Create mode with default EMPTY_FORM values.
  const openAddForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  };

  // Open the product form in Edit mode, copying all fields from the selected product and scrolling to top.
  const openEditForm = (product) => {
    setEditingId(product._id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock,
      ecoBadge: product.ecoBadge || '',
      featured: Boolean(product.featured),
      material: product.material,
      reusability: product.reusability,
      packagingType: product.packagingType,
      // Convert array of tags into comma-separated string so it is easy to edit in an <input>.
      sustainabilityCharacteristics: (product.sustainabilityCharacteristics || []).join(', '),
      materialScore: product.materialScore,
      reusabilityScore: product.reusabilityScore,
      packagingScore: product.packagingScore,
      lifecycleScore: product.lifecycleScore,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Saves either a new product (POST /api/products) or edits an existing one (PUT /api/products/:id).
   */
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      // Convert numeric strings from HTML inputs into Numbers before sending JSON to Express.
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        materialScore: Number(formData.materialScore),
        reusabilityScore: Number(formData.reusabilityScore),
        packagingScore: Number(formData.packagingScore),
        lifecycleScore: Number(formData.lifecycleScore),
      };

      if (editingId) {
        await productAPI.update(editingId, payload);
        showToast('success', 'Product updated successfully.');
      } else {
        await productAPI.create(payload);
        showToast('success', 'New sustainable product added.');
      }
      setShowForm(false);
      setEditingId(null);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  // Confirm with the admin before permanently deleting a product via DELETE /api/products/:id.
  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalogue?`)) return;
    try {
      await productAPI.remove(product._id);
      showToast('success', `Deleted "${product.name}".`);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to delete product.');
    }
  };

  // Adjust product stock by +1 or -1 (clamped at 0) and update local state immediately for snappy UX.
  const handleQuickStockChange = async (product, delta) => {
    const nextStock = Math.max(0, product.stock + delta);
    try {
      await productAPI.update(product._id, { stock: nextStock });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, stock: nextStock } : p))
      );
      showToast('success', `Updated stock for ${product.name} to ${nextStock}.`);
    } catch {
      showToast('error', 'Could not update inventory.');
    }
  };

  // Send PATCH /api/orders/:id/status to advance an order's fulfillment status.
  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await orderAPI.updateStatus(orderId, nextStatus);
      showToast('success', `Order status updated to ${nextStatus}.`);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not update order status.');
    }
  };

  // Send PATCH /api/orders/:id/payment-status to record whether COD cash has been collected ('Paid' / 'Pending').
  const handlePaymentStatusChange = async (orderId, nextPaymentStatus) => {
    try {
      await orderAPI.updatePaymentStatus(orderId, nextPaymentStatus);
      showToast('success', `COD payment status updated to ${nextPaymentStatus}.`);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not update payment status.');
    }
  };

  // Show administrators the live Eco Score sum immediately while editing; the backend pre('save') hook
  // performs the authoritative calculation and range clamping when saving to MongoDB.
  const livePreviewEcoScore =
    Number(formData.materialScore || 0) +
    Number(formData.reusabilityScore || 0) +
    Number(formData.packagingScore || 0) +
    Number(formData.lifecycleScore || 0);

  // Filter loaded products client-side for instant search inside the Products & Inventory tab.
  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.ecoBadge?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Admin Editorial Header Band */}
      <section className="page-band-header band-pale">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <div style={{ marginBottom: '0.65rem' }}>
              <BrandLogo variant="primary" size="sm" showTagline={false} />
            </div>
            <h1 className="page-band-title">Admin Operations Dashboard</h1>
            <p className="page-band-subtitle">
              Manage sustainable products, inventory counts, fulfillment statuses, and Cash on Delivery collection.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-pill"
            onClick={() => {
              setActiveTab('products');
              openAddForm();
            }}
          >
            <Plus size={17} /> Add New Product
          </button>
        </div>
      </section>

      <div className="container page-section">

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        {[
          { id: 'overview', label: 'Overview & Analytics' },
          { id: 'products', label: `Products & Inventory (${products.length})` },
          { id: 'orders', label: `Customer Orders (${orders.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-pill ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.15rem' }}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton-box" style={{ height: '110px' }} />
          ))}
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW & ANALYTICS */}
          {activeTab === 'overview' && stats && (
            <div style={{ display: 'grid', gap: '1.75rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.15rem' }}>
                <div className="card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                    <span>Total Products</span>
                    <span className="section-heading-icon" style={{ width: '32px', height: '32px' }}>
                      <Package size={16} />
                    </span>
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)', marginTop: '0.45rem' }}>
                    {stats.totalProducts}
                  </div>
                </div>

                <div className="card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                    <span>Registered Customers</span>
                    <span className="section-heading-icon" style={{ width: '32px', height: '32px' }}>
                      <Users size={16} />
                    </span>
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)', marginTop: '0.45rem' }}>
                    {stats.totalUsers}
                  </div>
                </div>

                <div className="card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                    <span>Total Orders</span>
                    <span className="section-heading-icon" style={{ width: '32px', height: '32px' }}>
                      <ShoppingBag size={16} />
                    </span>
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)', marginTop: '0.45rem' }}>
                    {stats.totalOrders}
                  </div>
                </div>

                <div className="card" style={{ padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                    <span>Total Order Value</span>
                    <span className="section-heading-icon" style={{ width: '32px', height: '32px' }}>
                      <IndianRupee size={16} />
                    </span>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)', marginTop: '0.45rem' }}>
                    {formatINR(stats.totalRevenue || 0)}
                  </div>
                </div>
              </div>

              {/* Order Status Breakdown + Low Stock Alerts */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
                <div className="card" style={{ padding: '1.45rem' }}>
                  <h2 style={{ fontSize: '1.12rem', marginBottom: '1rem' }}>Order Status Statistics</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '0.8rem' }}>
                    {ORDER_STATUSES.map((st) => (
                      <div
                        key={st}
                        style={{
                          padding: '0.9rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--color-cream)',
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>{st}</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                          {stats.statusCounts?.[st] || 0}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ padding: '1.45rem' }}>
                  <h2 style={{ fontSize: '1.12rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <AlertTriangle size={18} color="var(--color-warning)" /> Low Stock Inventory (&le; 10)
                  </h2>
                  {stats.lowStockProducts?.length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', fontSize: '0.92rem' }}>
                      All products currently have healthy stock levels.
                    </p>
                  ) : (
                    <ul style={{ listStyle: 'none', display: 'grid', gap: '0.65rem', fontSize: '0.9rem' }}>
                      {stats.lowStockProducts.map((p) => (
                        <li
                          key={p._id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '0.55rem 0.75rem',
                            backgroundColor: 'var(--color-cream)',
                            borderRadius: 'var(--radius-xs)',
                          }}
                        >
                          <span>{p.name}</span>
                          <strong style={{ color: p.stock === 0 ? 'var(--color-danger)' : 'var(--color-warning)' }}>
                            {p.stock} left
                          </strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Recent Orders Snapshot */}
              {stats.recentOrders?.length > 0 && (
                <div className="card" style={{ padding: '1.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h2 style={{ fontSize: '1.12rem' }}>Recent Customer Orders</h2>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-pill"
                      onClick={() => setActiveTab('orders')}
                    >
                      Manage All Orders
                    </button>
                  </div>

                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Payment</th>
                          <th>Order Status</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentOrders.map((order) => (
                          <tr key={order._id}>
                            <td>
                              <Link to={`/orders/${order._id}`} style={{ fontWeight: 700, color: 'var(--color-forest)' }}>
                                {order.orderId}
                              </Link>
                            </td>
                            <td>{order.user?.name || order.shippingAddress?.fullName}</td>
                            <td>
                              <span
                                className={`status-badge ${
                                  order.paymentStatus === 'Paid' ? 'status-delivered' : 'status-pending'
                                }`}
                              >
                                {order.paymentMethod} &middot; {order.paymentStatus}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge status-${order.status.toLowerCase()}`}>
                                {order.status}
                              </span>
                            </td>
                            <td><strong className="tabular-nums">{formatINR(order.totalAmount)}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS & INVENTORY */}
          {activeTab === 'products' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {showForm && (
                <div className="card" style={{ padding: '1.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.25rem' }}>
                      {editingId ? 'Edit Product' : 'Add New Sustainable Product'}
                    </h2>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-pill"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleSaveProduct}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Product Name *</label>
                        <input name="name" className="form-input" value={formData.name} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Category *</label>
                        <select name="category" className="form-select" value={formData.category} onChange={handleFormChange}>
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Price (₹) *</label>
                        <input name="price" type="number" step="0.01" min="0" className="form-input" value={formData.price} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Stock Quantity *</label>
                        <input name="stock" type="number" min="0" className="form-input" value={formData.stock} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Image Path / URL *</label>
                        <input name="image" className="form-input" value={formData.image} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Eco Badge Label</label>
                        <input name="ecoBadge" className="form-input" placeholder="e.g., Plastic-Free" value={formData.ecoBadge} onChange={handleFormChange} />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description *</label>
                      <textarea name="description" rows="3" className="form-textarea" value={formData.description} onChange={handleFormChange} required />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Primary Material *</label>
                        <input name="material" className="form-input" placeholder="e.g., FSC Bamboo" value={formData.material} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Reusability *</label>
                        <input name="reusability" className="form-input" placeholder="e.g., Multi-year reusable" value={formData.reusability} onChange={handleFormChange} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Packaging Type *</label>
                        <input name="packagingType" className="form-input" placeholder="e.g., Recycled kraft box" value={formData.packagingType} onChange={handleFormChange} required />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Sustainability Characteristics (comma-separated)</label>
                      <input
                        name="sustainabilityCharacteristics"
                        className="form-input"
                        placeholder="Biodegradable, Plastic-free packaging, Low-water crop"
                        value={formData.sustainabilityCharacteristics}
                        onChange={handleFormChange}
                      />
                    </div>

                    <div style={{ padding: '1rem', backgroundColor: 'var(--color-cream)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <strong>Eco Score Rubric Inputs</strong>
                        <span className="eco-badge">Preview Total: {livePreviewEcoScore} / 100</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.85rem' }}>
                        <div>
                          <label className="form-label">Material (0–30)</label>
                          <input name="materialScore" type="number" min="0" max="30" className="form-input" value={formData.materialScore} onChange={handleFormChange} />
                        </div>
                        <div>
                          <label className="form-label">Reusability (0–30)</label>
                          <input name="reusabilityScore" type="number" min="0" max="30" className="form-input" value={formData.reusabilityScore} onChange={handleFormChange} />
                        </div>
                        <div>
                          <label className="form-label">Packaging (0–20)</label>
                          <input name="packagingScore" type="number" min="0" max="20" className="form-input" value={formData.packagingScore} onChange={handleFormChange} />
                        </div>
                        <div>
                          <label className="form-label">Lifecycle (0–20)</label>
                          <input name="lifecycleScore" type="number" min="0" max="20" className="form-input" value={formData.lifecycleScore} onChange={handleFormChange} />
                        </div>
                      </div>
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
                      <input type="checkbox" name="featured" checked={formData.featured} onChange={handleFormChange} />
                      Feature this product on the Homepage
                    </label>

                    <button type="submit" className="btn btn-primary btn-pill" disabled={savingProduct}>
                      {savingProduct ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                    </button>
                  </form>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
                  <Search
                    size={15}
                    style={{
                      position: 'absolute',
                      left: '0.85rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--color-muted)',
                    }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '2.35rem' }}
                    placeholder="Filter products by name, category, or badge..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    aria-label="Filter admin products"
                  />
                </div>
                <span style={{ fontSize: '0.86rem', color: 'var(--color-muted)' }}>
                  Showing <strong className="tabular-nums">{filteredProducts.length}</strong> of {products.length} products
                </span>
              </div>

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Eco Score</th>
                      <th>Inventory</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <SafeImage
                              src={p.image}
                              alt={p.name}
                              style={{ width: '46px', height: '46px', borderRadius: '8px', objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                                {p.ecoBadge} {p.featured ? '· Featured' : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{p.category}</td>
                        <td><strong className="tabular-nums">{formatINR(p.price)}</strong></td>
                        <td>
                          <span className="eco-badge">{p.ecoScore}/100</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '0.2rem 0.55rem' }}
                              onClick={() => handleQuickStockChange(p, -1)}
                              aria-label={`Decrease stock for ${p.name}`}
                            >
                              -
                            </button>
                            <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '0.2rem 0.55rem' }}
                              onClick={() => handleQuickStockChange(p, 1)}
                              aria-label={`Increase stock for ${p.name}`}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm btn-pill"
                              onClick={() => openEditForm(p)}
                              title="Edit Product"
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm btn-pill"
                              onClick={() => handleDeleteProduct(p)}
                              title="Delete Product"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS & COD PAYMENT MANAGEMENT */}
          {activeTab === 'orders' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <label htmlFor="admin-order-filter" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                  Filter by Order Status:
                </label>
                <select
                  id="admin-order-filter"
                  className="form-select"
                  style={{ width: 'auto' }}
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                >
                  <option value="All">All Orders</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer &amp; Address</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>COD Payment Status</th>
                      <th>Order Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>
                          <Link to={`/orders/${order._id}`} style={{ fontWeight: 700, color: 'var(--color-forest)' }}>
                            {order.orderId}
                          </Link>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                          <span className="eco-badge" style={{ marginTop: '0.3rem' }}>
                            {order.paymentMethod}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{order.user?.name || order.shippingAddress.fullName}</div>
                          <div style={{ fontSize: '0.79rem', color: 'var(--color-muted)' }}>
                            {order.user?.email || order.shippingAddress.email}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '0.2rem' }}>
                            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {order.items.reduce((acc, item) => acc + item.quantity, 0)} items
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                            {order.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                          </div>
                        </td>
                        <td><strong className="tabular-nums">{formatINR(order.totalAmount)}</strong></td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <select
                              className="form-select"
                              style={{ width: 'auto', minWidth: '125px', padding: '0.42rem 0.7rem' }}
                              value={order.paymentStatus}
                              onChange={(e) => handlePaymentStatusChange(order._id, e.target.value)}
                              aria-label={`Payment status for order ${order.orderId}`}
                            >
                              {PAYMENT_STATUSES.map((ps) => (
                                <option key={ps} value={ps}>{ps}</option>
                              ))}
                            </select>
                            {order.paymentStatus === 'Pending' && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm btn-pill"
                                onClick={() => handlePaymentStatusChange(order._id, 'Paid')}
                              >
                                Mark Cash Collected
                              </button>
                            )}
                          </div>
                        </td>
                        <td>
                          {/* Normalize legacy 'Pending' status to 'Placed' so dropdown selection matches ORDER_STATUSES. */}
                          <select
                            className="form-select"
                            style={{ width: 'auto', minWidth: '140px', padding: '0.42rem 0.7rem' }}
                            value={order.status === 'Pending' ? 'Placed' : order.status}
                            onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                            aria-label={`Order status for order ${order.orderId}`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
