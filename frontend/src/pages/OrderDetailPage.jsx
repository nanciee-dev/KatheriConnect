import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../api/orderApi';
import { getPaymentByOrder, confirmPayment } from '../api/paymentApi';
import StatusBadge from '../components/StatusBadge';
import LoadingWeave from '../components/LoadingWeave';
import WeaveDivider from '../components/WeaveDivider';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      getOrderById(id),
      getPaymentByOrder(id).catch(() => null),
    ])
      .then(([orderData, paymentData]) => {
        setOrder(orderData);
        setPayment(paymentData);
      })
      .catch(() => setError('This order could not be found.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleRetry = async (success) => {
    setConfirming(true);
    try {
      await confirmPayment(payment.id, { method: payment.method || 'UPI', success });
      load();
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <div className="page container"><LoadingWeave label="Fetching order" /></div>;
  if (error) return <div className="page container"><div className="alert alert-error">{error}</div></div>;
  if (!order) return null;

  const canRetryPayment = order.status === 'PAYMENT_PENDING' || order.status === 'PAYMENT_FAILED';

  return (
    <div className="page container" style={{ maxWidth: 640 }}>
      <Link to="/orders" style={{ fontSize: '0.85rem', color: 'var(--ink-soft)' }}>&larr; Back to orders</Link>
      <h1 style={{ marginTop: '0.5rem' }}>Order #{order.id}</h1>
      <StatusBadge status={order.status} />
      <WeaveDivider compact />

      <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        {order.items.map((item) => (
          <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--thread-light)' }}>
            <span>{item.productName} <span style={{ color: 'var(--ink-soft)' }}>× {item.quantity}</span></span>
            <span className="mono">₹{(item.priceAtOrder * item.quantity).toLocaleString('en-IN')}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', fontWeight: 600 }}>
          <span>Total</span>
          <span className="mono" style={{ color: 'var(--maroon)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
        </div>
      </div>

      <h3>Shipping to</h3>
      <p>{order.shippingAddress}</p>

      {payment && (
        <>
          <h3>Payment</h3>
          <p>
            <StatusBadge status={payment.status} />{' '}
            {payment.transactionId && <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>{payment.transactionId}</span>}
          </p>
        </>
      )}

      {canRetryPayment && payment && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <p style={{ marginBottom: '1rem' }}>This order is waiting on payment. Retry it below (simulated gateway).</p>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary btn-block" disabled={confirming} onClick={() => handleRetry(true)}>
              Simulate success
            </button>
            <button className="btn btn-outline btn-block" disabled={confirming} onClick={() => handleRetry(false)}>
              Simulate failure
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
