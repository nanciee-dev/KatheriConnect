import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api/orderApi';
import { getPaymentByOrder, confirmPayment } from '../api/paymentApi';
import WeaveDivider from '../components/WeaveDivider';
import LoadingWeave from '../components/LoadingWeave';

const STEPS = {
  ADDRESS: 'address',
  PLACING: 'placing',
  PAYMENT: 'payment',
  CONFIRMING: 'confirming',
  DONE: 'done',
};

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(STEPS.ADDRESS);
  const [address, setAddress] = useState(user?.address || '');
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [method, setMethod] = useState('UPI');
  const [error, setError] = useState(null);

  if (items.length === 0 && step === STEPS.ADDRESS) {
    return (
      <div className="page container">
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">Browse the catalog</Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError(null);
    setStep(STEPS.PLACING);
    try {
      const createdOrder = await createOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: address,
      });
      setOrder(createdOrder);

      // Order Service kicked off a payment session with Payment Service - fetch it.
      const paymentRecord = await getPaymentByOrder(createdOrder.id);
      setPayment(paymentRecord);
      setStep(STEPS.PAYMENT);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place your order. Please check stock availability and try again.');
      setStep(STEPS.ADDRESS);
    }
  };

  // Simulates the mock payment gateway callback described in the backend README.
  const handleConfirmPayment = async (success) => {
    setStep(STEPS.CONFIRMING);
    setError(null);
    try {
      await confirmPayment(payment.paymentId ?? payment.id, { method, success });
      if (success) {
        clearCart();
        setStep(STEPS.DONE);
      } else {
        setError('Payment was declined by the gateway. You can retry from your order history.');
        setStep(STEPS.PAYMENT);
      }
    } catch {
      setError('Could not confirm payment right now. Please try again.');
      setStep(STEPS.PAYMENT);
    }
  };

  return (
    <div className="page container" style={{ maxWidth: 560 }}>
      <h1>Checkout</h1>
      <WeaveDivider compact />

      {error && <div className="alert alert-error">{error}</div>}

      {(step === STEPS.ADDRESS || step === STEPS.PLACING) && (
        <form className="form-card" style={{ maxWidth: 560 }} onSubmit={handlePlaceOrder}>
          <div className="field">
            <label htmlFor="address">Shipping address</label>
            <textarea
              id="address"
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House no, street, city, state, PIN"
            />
          </div>

          <div className="cart-summary-line">
            <span>Order total</span>
            <span className="mono">₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={step === STEPS.PLACING}>
            {step === STEPS.PLACING ? 'Placing order…' : 'Place order'}
          </button>
        </form>
      )}

      {step === STEPS.PAYMENT && payment && (
        <div className="form-card" style={{ maxWidth: 560 }}>
          <p className="eyebrow">Mock payment gateway</p>
          <p>
            Order <span className="mono">#{order.id}</span> created — pay{' '}
            <span className="mono" style={{ color: 'var(--maroon)' }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span> to confirm it.
          </p>

          <div className="field">
            <label htmlFor="method">Payment method</label>
            <select id="method" value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="NET_BANKING">Net Banking</option>
              <option value="COD">Cash on Delivery</option>
            </select>
          </div>

          <p style={{ fontSize: '0.8rem', color: 'var(--ink-soft)' }}>
            This is a simulated gateway for demo purposes — pick an outcome below, just like
            a real webhook callback would report success or failure.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary btn-block" onClick={() => handleConfirmPayment(true)}>
              Simulate success
            </button>
            <button className="btn btn-outline btn-block" onClick={() => handleConfirmPayment(false)}>
              Simulate failure
            </button>
          </div>
        </div>
      )}

      {step === STEPS.CONFIRMING && <LoadingWeave label="Confirming payment" />}

      {step === STEPS.DONE && (
        <div className="form-card" style={{ maxWidth: 560, textAlign: 'center' }}>
          <div className="alert alert-success">Payment successful — your order is confirmed.</div>
          <p>Order <span className="mono">#{order.id}</span> is now being prepared by the weaver.</p>
          <button className="btn btn-primary" onClick={() => navigate(`/orders/${order.id}`)}>
            View order
          </button>
        </div>
      )}

      <style>{`
        .cart-summary-line { display: flex; justify-content: space-between; font-weight: 600; padding: 0.75rem 0; border-top: 1px solid var(--thread); margin-bottom: 1.25rem; }
      `}</style>
    </div>
  );
}
