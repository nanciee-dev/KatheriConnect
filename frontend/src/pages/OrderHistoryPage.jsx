import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getOrdersByBuyer } from '../api/orderApi';
import StatusBadge from '../components/StatusBadge';
import LoadingWeave from '../components/LoadingWeave';
import WeaveDivider from '../components/WeaveDivider';

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getOrdersByBuyer(user.userId)
      .then((data) => setOrders(data.sort((a, b) => b.id - a.id)))
      .catch(() => setError('Could not load your orders right now.'))
      .finally(() => setLoading(false));
  }, [user.userId]);

  return (
    <div className="page container" style={{ maxWidth: 760 }}>
      <h1>My orders</h1>
      <WeaveDivider compact />

      {loading && <LoadingWeave label="Pulling up your orders" />}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <p>No orders yet.</p>
          <Link to="/" className="btn btn-primary">Browse the catalog</Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {orders.map((order) => (
            <Link
              to={`/orders/${order.id}`}
              key={order.id}
              className="card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', color: 'var(--ink)' }}
            >
              <div>
                <div className="mono" style={{ fontWeight: 600 }}>Order #{order.id}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>
                  {order.items.length} item{order.items.length > 1 ? 's' : ''} · {new Date(order.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <span className="mono" style={{ color: 'var(--maroon)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                <StatusBadge status={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
