/*
  Admin overview showing KPI cards, order status counts, low-stock alerts, and recent orders.

  | Package / Module | Purpose |
  | Link             | Opens a recent order's detail page. |
  | lucide-react     | Provides metric and warning icons. |
  | formatINR        | Formats order values and total revenue in INR. |
*/
import { Link } from 'react-router-dom';
import { Package, Users, ShoppingBag, IndianRupee, AlertTriangle } from 'lucide-react';
import { formatINR } from '../../utils/currency';

const AdminOverviewTab = ({ stats, orderStatuses, onOpenOrders }) => {
  // Configuration list for the four top summary metric cards.
  const summaryCards = [
    { label: 'Total Products', value: stats.totalProducts, Icon: Package },
    { label: 'Registered Customers', value: stats.totalUsers, Icon: Users },
    { label: 'Total Orders', value: stats.totalOrders, Icon: ShoppingBag },
    { label: 'Total Order Value', value: formatINR(stats.totalRevenue || 0), Icon: IndianRupee, numeric: true },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      {/* Top 4 KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.15rem' }}>
        {summaryCards.map(({ label, value, Icon, numeric }) => (
          <div key={label} className="card" style={{ padding: '1.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
              <span>{label}</span>
              <span className="section-heading-icon" style={{ width: '32px', height: '32px' }}>
                <Icon size={16} />
              </span>
            </div>
            <div
              className={numeric ? 'tabular-nums' : undefined}
              style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)', marginTop: '0.45rem' }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Order Status Breakdown + Low Stock Alerts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.45rem' }}>
          <h2 style={{ fontSize: '1.12rem', marginBottom: '1rem' }}>Order Status Statistics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '0.8rem' }}>
            {orderStatuses.map((statusName) => (
              <div
                key={statusName}
                style={{
                  padding: '0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-cream)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>{statusName}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                  {stats.statusCounts?.[statusName] || 0}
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

      {/* Recent Customer Orders Snapshot */}
      {stats.recentOrders?.length > 0 && (
        <div className="card" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.12rem' }}>Recent Customer Orders</h2>
            <button type="button" className="btn btn-outline btn-sm btn-pill" onClick={onOpenOrders}>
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
  );
};

export default AdminOverviewTab;
