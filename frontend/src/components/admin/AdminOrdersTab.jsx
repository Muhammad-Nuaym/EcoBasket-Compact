/*
  Admin orders table for filtering orders and updating delivery and COD payment status.

  | Package / Module | Purpose |
  | Link             | Opens the full order detail view for any order. |
  | formatINR        | Formats order totals in Indian Rupees. |
*/
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency';

const AdminOrdersTab = ({
  orders,
  orderStatusFilter,
  orderStatuses,
  paymentStatuses,
  onFilterChange,
  onOrderStatusChange,
  onPaymentStatusChange,
}) => {
  return (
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
          onChange={(e) => onFilterChange(e.target.value)}
        >
          <option value="All">All Orders</option>
          {orderStatuses.map((st) => (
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
                      onChange={(e) => onPaymentStatusChange(order._id, e.target.value)}
                      aria-label={`Payment status for order ${order.orderId}`}
                    >
                      {paymentStatuses.map((ps) => (
                        <option key={ps} value={ps}>{ps}</option>
                      ))}
                    </select>
                    {order.paymentStatus === 'Pending' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-pill"
                        onClick={() => onPaymentStatusChange(order._id, 'Paid')}
                      >
                        Mark Cash Collected
                      </button>
                    )}
                  </div>
                </td>
                <td>
                  {/* Normalize legacy 'Pending' status to 'Placed' so the dropdown matches orderStatuses. */}
                  <select
                    className="form-select"
                    style={{ width: 'auto', minWidth: '140px', padding: '0.42rem 0.7rem' }}
                    value={order.status === 'Pending' ? 'Placed' : order.status}
                    onChange={(e) => onOrderStatusChange(order._id, e.target.value)}
                    aria-label={`Order status for order ${order.orderId}`}
                  >
                    {orderStatuses.map((st) => (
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
  );
};

export default AdminOrdersTab;
