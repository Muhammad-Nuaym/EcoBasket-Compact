// Import React hooks for managing admin tabs, API refreshes, product form state, and search filters.
import { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
// Import admin, product, and order API helpers from frontend/src/services/api.js.
import { adminAPI, productAPI, orderAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import BrandLogo from '../components/BrandLogo';
import { BotanicalSprig } from '../components/SectionDecor';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminProductsTab from '../components/admin/AdminProductsTab';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';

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
 * Coordinates the 3 admin tabs (Overview, Products & Inventory, Customer Orders)
 * using AdminOverviewTab, AdminProductsTab, and AdminOrdersTab.
 */
const AdminDashboardPage = () => {
  const { showToast } = useToast();

  // Active dashboard tab ('overview' | 'products' | 'orders').
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [productSearch, setProductSearch] = useState('');

  // Loading indicator and Add/Edit product form state (`editingId === null` means Create mode).
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Fetch admin stats, all products, and filtered orders in parallel.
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

  useEffect(() => {
    fetchAllAdminData();
  }, [fetchAllAdminData]);

  // Update the matching field in `formData`.
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Open the product form in Create mode.
  const openAddForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  };

  // Open the product form in Edit mode with all existing fields populated.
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
      sustainabilityCharacteristics: (product.sustainabilityCharacteristics || []).join(', '),
      materialScore: product.materialScore,
      reusabilityScore: product.reusabilityScore,
      packagingScore: product.packagingScore,
      lifecycleScore: product.lifecycleScore,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Save a new product (POST) or update an existing product (PUT).
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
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

  // Confirm before deleting a product permanently.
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

  // Adjust product stock by +1 or -1 (clamped at 0).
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

  // Update order fulfillment stage (Placed -> Delivered).
  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await orderAPI.updateStatus(orderId, nextStatus);
      showToast('success', `Order status updated to ${nextStatus}.`);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not update order status.');
    }
  };

  // Record whether COD cash has been collected ('Pending' / 'Paid').
  const handlePaymentStatusChange = async (orderId, nextPaymentStatus) => {
    try {
      await orderAPI.updatePaymentStatus(orderId, nextPaymentStatus);
      showToast('success', `COD payment status updated to ${nextPaymentStatus}.`);
      await fetchAllAdminData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Could not update payment status.');
    }
  };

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
        {/* Dashboard Tab Buttons */}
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
            {activeTab === 'overview' && stats && (
              <AdminOverviewTab
                stats={stats}
                orderStatuses={ORDER_STATUSES}
                onOpenOrders={() => setActiveTab('orders')}
              />
            )}

            {activeTab === 'products' && (
              <AdminProductsTab
                products={products}
                categories={CATEGORIES}
                showForm={showForm}
                editingId={editingId}
                formData={formData}
                savingProduct={savingProduct}
                productSearch={productSearch}
                onSearchChange={setProductSearch}
                onFormChange={handleFormChange}
                onSaveProduct={handleSaveProduct}
                onCancelForm={() => setShowForm(false)}
                onOpenEdit={openEditForm}
                onDeleteProduct={handleDeleteProduct}
                onQuickStockChange={handleQuickStockChange}
              />
            )}

            {activeTab === 'orders' && (
              <AdminOrdersTab
                orders={orders}
                orderStatusFilter={orderStatusFilter}
                orderStatuses={ORDER_STATUSES}
                paymentStatuses={PAYMENT_STATUSES}
                onFilterChange={setOrderStatusFilter}
                onOrderStatusChange={handleOrderStatusChange}
                onPaymentStatusChange={handlePaymentStatusChange}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
