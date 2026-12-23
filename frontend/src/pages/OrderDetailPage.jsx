/*
  Order detail page showing confirmation banner, tracking steps, address, totals, and history.

  | Package / Hook | Purpose |
  | useState       | Stores the loaded order, loading flag, and error message. |
  | useEffect      | Fetches order details whenever the URL `:id` changes. |
  | useParams      | Reads the order ID from `/orders/:id`. |
  | useSearchParams | Detects `?confirmed=true` right after placing an order. |
  | orderAPI       | Calls `GET /api/orders/:id`. |
  | formatINR      | Formats prices and totals in Indian Rupees. |
*/
import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowLeft,
  MapPin,
  Banknote,
  Clock,
  Check,
  ShoppingBag,
  Package,
} from 'lucide-react';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/currency';
import SafeImage from '../components/SafeImage';
import { BotanicalSprig } from '../components/SectionDecor';

// Five fulfillment stages matching Order.js ORDER_STATUSES.
const STEPS = ['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isConfirmed = searchParams.get('confirmed') === 'true';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load the order details; backend checks that the viewer owns it or is an admin.
  useEffect(() => {
    orderAPI
      .getById(id)
      .then((res) => setOrder(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load order details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container page-section">
        <p style={{ color: 'var(--color-muted)' }}>Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Order not found.'}</div>
        <Link to="/orders" className="btn btn-outline btn-pill">
          Back to My Orders
        </Link>
      </div>
    );
  }

  // Treat any legacy 'Pending' status as 'Placed' so it highlights step 1 cleanly.
  const normalizedStatus = order.status === 'Pending' ? 'Placed' : order.status;
  const currentStepIndex = Math.max(0, STEPS.indexOf(normalizedStatus));
  const statusClass = `status-${normalizedStatus.toLowerCase()}`;

  return (
    <div>
      <section className="page-band-header band-pale">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <Link to="/orders" className="btn btn-outline btn-sm btn-pill" style={{ marginBottom: '0.85rem' }}>
              <ArrowLeft size={14} /> All My Orders
            </Link>
            <h1 className="page-band-title">Order {order.orderId}</h1>
            <p className="page-band-subtitle">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className={`status-badge ${statusClass}`}>Order: {normalizedStatus}</span>
            <span
              className={`status-badge ${
                order.paymentStatus === 'Paid' ? 'status-delivered' : 'status-pending'
              }`}
            >
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>
      </section>

      <div className="container page-section">

      {/* Order Confirmation Banner shown right after COD checkout */}
      {isConfirmed && (
        <div
          className="card"
          style={{
            padding: '1.85rem',
            marginBottom: '1.75rem',
            backgroundColor: 'var(--color-light-sage)',
            borderColor: 'var(--color-sage-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-forest)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <CheckCircle2 size={26} />
            </div>

            <div style={{ flex: 1, minWidth: '250px' }}>
              <h1 style={{ fontSize: '1.6rem', color: 'var(--color-forest)', marginBottom: '0.4rem' }}>
                Your Order Has Been Placed Successfully!
              </h1>
              <p style={{ color: '#39463B', fontSize: '0.95rem', marginBottom: '1rem', maxWidth: '680px' }}>
                Thank you for choosing EcoBasket. Your sustainable products will be delivered to
                your doorstep. Please pay in cash when your order arrives.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <span className="eco-badge" style={{ backgroundColor: '#FFFFFF' }}>
                  Order ID: <strong>{order.orderId}</strong>
                </span>
                <span className="eco-badge" style={{ backgroundColor: '#FFFFFF' }}>
                  Payment Method: <strong>Cash on Delivery (COD)</strong>
                </span>
                <span className="eco-badge" style={{ backgroundColor: '#FFFFFF' }}>
                  Payment Status: <strong>{order.paymentStatus}</strong>
                </span>
                <span className="eco-badge" style={{ backgroundColor: '#FFFFFF' }}>
                  Order Status: <strong>{normalizedStatus}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/orders" className="btn btn-primary btn-pill">
                  <Package size={16} /> View My Orders
                </Link>
                <Link to="/shop" className="btn btn-outline btn-pill">
                  <ShoppingBag size={16} /> Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5-Step Order Progress Tracker */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
        <h3 style={{ fontSize: '1.08rem', marginBottom: '1.2rem' }}>Order Tracking Progress</h3>
        <div className="order-stepper-grid">
          {STEPS.map((step, idx) => {
            const completed = idx <= currentStepIndex;
            return (
              <div key={step} className={`order-step-card ${completed ? 'completed' : ''}`}>
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    margin: '0 auto 0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: completed ? 'var(--color-forest)' : '#CBD5E1',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                  }}
                >
                  {completed ? <Check size={15} /> : idx + 1}
                </div>
                <div
                  style={{
                    fontWeight: completed ? 700 : 500,
                    fontSize: '0.9rem',
                    color: completed ? 'var(--color-forest)' : 'var(--color-muted)',
                  }}
                >
                  {step}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two-column Delivery Address and Payment & Totals cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '1.5rem',
          marginBottom: '1.75rem',
        }}
      >
        <div className="card" style={{ padding: '1.45rem' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <MapPin size={17} color="var(--color-forest)" /> Delivery Address
          </h3>
          <p style={{ fontSize: '0.92rem', color: 'var(--color-muted)', lineHeight: 1.65 }}>
            <strong style={{ color: 'var(--color-charcoal)' }}>{order.shippingAddress.fullName}</strong>
            {order.shippingAddress.email ? (
              <>
                <br />
                {order.shippingAddress.email}
              </>
            ) : null}
            <br />
            {order.shippingAddress.houseNumber ? `${order.shippingAddress.houseNumber}, ` : ''}
            {order.shippingAddress.addressLine}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
            <br />
            Phone: {order.shippingAddress.phone}
          </p>
        </div>

        <div className="card" style={{ padding: '1.45rem' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Banknote size={17} color="var(--color-forest)" /> Payment &amp; Totals
          </h3>
          <div style={{ fontSize: '0.92rem', display: 'grid', gap: '0.45rem' }}>
            <div>
              <strong>Payment Method:</strong> Cash on Delivery ({order.paymentMethod})
            </div>
            <div>
              <strong>Payment Status:</strong>{' '}
              <span
                className={`status-badge ${
                  order.paymentStatus === 'Paid' ? 'status-delivered' : 'status-pending'
                }`}
              >
                {order.paymentStatus}
              </span>
            </div>
            <div>
              <strong>Subtotal:</strong> {formatINR(order.subtotal)}
            </div>
            <div>
              <strong>Shipping:</strong>{' '}
              {order.shippingCost === 0 ? 'FREE' : formatINR(order.shippingCost)}
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.12rem', color: 'var(--color-forest)', marginTop: '0.25rem' }}>
              <strong>Total Amount: {formatINR(order.totalAmount)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Products Snapshot List */}
      <div className="card" style={{ padding: '1.45rem', marginBottom: '1.75rem' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>Ordered Products</h3>
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {order.items.map((item) => (
            <div
              key={item.product}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                paddingBottom: '0.8rem',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <SafeImage
                  src={item.image}
                  alt={item.name}
                  style={{ width: '58px', height: '58px', borderRadius: '8px', objectFit: 'cover' }}
                />
                <div>
                  <Link to={`/products/${item.product}`} style={{ fontWeight: 700, color: 'var(--color-charcoal)' }}>
                    {item.name}
                  </Link>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-muted)' }}>
                    {formatINR(item.price)} &times; {item.quantity}
                  </div>
                </div>
              </div>
              <strong className="tabular-nums" style={{ color: 'var(--color-forest)' }}>
                {formatINR(item.price * item.quantity)}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Chronological Status History Timeline */}
      {order.statusHistory?.length > 0 && (
        <div className="card" style={{ padding: '1.45rem' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Clock size={17} color="var(--color-forest)" /> Status History
          </h3>
          <ul style={{ listStyle: 'none', display: 'grid', gap: '0.65rem', fontSize: '0.9rem' }}>
            {order.statusHistory.map((entry, i) => (
              <li
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  padding: '0.6rem 0.85rem',
                  backgroundColor: 'var(--color-cream)',
                  borderRadius: 'var(--radius-xs)',
                }}
              >
                <span>
                  <strong style={{ color: 'var(--color-forest)' }}>{entry.status}:</strong> {entry.note}
                </span>
                <span style={{ color: 'var(--color-muted)', fontSize: '0.82rem' }}>
                  {new Date(entry.updatedAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
    </div>
  );
};

export default OrderDetailPage;
