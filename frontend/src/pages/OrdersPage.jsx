// Import React hooks to load the signed-in customer's orders when the page opens.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Calendar, Banknote } from 'lucide-react';
// Import orderAPI.getMyOrders (GET /api/orders/my-orders).
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import { BotanicalSprig } from '../components/SectionDecor';

// Lookup map connecting each backend order/payment status to its CSS badge color class in index.css.
const STATUS_CLASS = {
  Placed: 'status-placed',
  Confirmed: 'status-confirmed',
  Processing: 'status-processing',
  Shipped: 'status-shipped',
  Delivered: 'status-delivered',
  Pending: 'status-pending',
};

/**
 * OrdersPage component (`/orders`, protected route):
 * Displays all previous orders placed by the logged-in customer with status badges and links to OrderDetailPage.
 */
const OrdersPage = () => {
  // List of Order documents returned for the current customer.
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch the customer's orders once when OrdersPage mounts (JWT is attached by api.js).
  useEffect(() => {
    orderAPI
      .getMyOrders()
      .then((res) => setOrders(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load orders.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Header Band */}
      <section className="page-band-header band-pale">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">My Orders &amp; Tracking</h1>
            <p className="page-band-subtitle">
              View your sustainable Cash on Delivery orders, payment status, and live delivery progress.
            </p>
          </div>
          <Link to="/shop" className="btn btn-outline btn-sm btn-pill">
            Shop More Items
          </Link>
        </div>
      </section>

      <div className="container page-section">

      {error && <div className="alert alert-error">{error}</div>}

      {/* Loading skeleton -> Empty orders state -> List of Order cards */}
      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {[1, 2].map((n) => (
            <div key={n} className="card" style={{ padding: '1.5rem' }}>
              <div className="skeleton-box" style={{ height: '24px', width: '35%', marginBottom: '0.75rem' }} />
              <div className="skeleton-box" style={{ height: '48px' }} />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '3.25rem 1.5rem', textAlign: 'center' }}>
          <Package size={44} color="var(--color-sage)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ marginBottom: '0.5rem' }}>No orders placed yet</h2>
          <p style={{ color: 'var(--color-muted)', marginBottom: '1.35rem' }}>
            Once you place a Cash on Delivery order on EcoBasket, it will appear here.
          </p>
          <Link to="/shop" className="btn btn-primary btn-pill">
            Explore Sustainable Products
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.2rem' }}>
          {orders.map((order) => (
            <div key={order._id} className="card" style={{ padding: '1.45rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  paddingBottom: '0.95rem',
                  borderBottom: '1px solid var(--color-border)',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--color-forest)' }}>
                    {order.orderId}
                  </div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--color-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                      marginTop: '0.25rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={13} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <span>&middot;</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Banknote size={13} />
                      Payment Method: Cash on Delivery
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <span className={`status-badge ${STATUS_CLASS[order.status] || 'status-placed'}`}>
                    {order.status}
                  </span>
                  <span
                    className={`status-badge ${
                      order.paymentStatus === 'Paid' ? 'status-delivered' : 'status-pending'
                    }`}
                  >
                    Payment: {order.paymentStatus}
                  </span>
                  <strong className="tabular-nums" style={{ fontSize: '1.12rem', color: 'var(--color-charcoal)', marginLeft: '0.2rem' }}>
                    {formatINR(order.totalAmount)}
                  </strong>
                  <Link to={`/orders/${order._id}`} className="btn btn-secondary btn-sm btn-pill">
                    Track Details <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Thumbnail strip of ordered items */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {order.items.map((item) => (
                  <div
                    key={item.product}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      backgroundColor: 'var(--color-cream)',
                      border: '1px solid var(--color-border)',
                      padding: '0.45rem 0.78rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.86rem',
                    }}
                  >
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      style={{ width: '34px', height: '34px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                    <span style={{ color: 'var(--color-muted)' }}>x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};

export default OrdersPage;
