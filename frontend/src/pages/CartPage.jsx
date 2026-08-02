import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import WeaveDivider from '../components/WeaveDivider';

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalAmount } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="page container">
        <h1>Your cart</h1>
        <div className="empty-state">
          <p>Nothing here yet.</p>
          <Link to="/" className="btn btn-primary">Browse the catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container" style={{ maxWidth: 760 }}>
      <h1>Your cart</h1>
      <WeaveDivider compact />

      <div className="cart-list">
        {items.map((item) => (
          <div className="cart-row" key={item.productId}>
            <div className="cart-row-thumb">
              {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <div className="cart-row-thumb-empty" />}
            </div>
            <div className="cart-row-info">
              <div className="cart-row-name">{item.name}</div>
              <div className="mono" style={{ color: 'var(--maroon)' }}>₹{Number(item.price).toLocaleString('en-IN')}</div>
            </div>
            <select
              value={item.quantity}
              onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
              style={{ width: 70, padding: '0.5rem', border: '1px solid var(--thread)', borderRadius: 4 }}
            >
              {Array.from({ length: Math.min(item.maxQuantity || 10, 10) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <div className="mono cart-row-subtotal">
              ₹{(item.price * item.quantity).toLocaleString('en-IN')}
            </div>
            <button className="btn btn-danger" onClick={() => removeItem(item.productId)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <span>Total</span>
        <span className="mono" style={{ fontSize: '1.3rem', color: 'var(--maroon)' }}>
          ₹{totalAmount.toLocaleString('en-IN')}
        </span>
      </div>

      <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>
        Proceed to checkout
      </button>

      <style>{`
        .cart-list { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 2rem; }
        .cart-row { display: flex; align-items: center; gap: 1rem; padding: 0.85rem; background: var(--white); border: 1px solid var(--thread); border-radius: 8px; }
        .cart-row-thumb { width: 56px; height: 56px; border-radius: 6px; overflow: hidden; background: var(--ivory-deep); flex-shrink: 0; }
        .cart-row-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .cart-row-info { flex: 1; min-width: 0; }
        .cart-row-name { font-weight: 600; margin-bottom: 0.15rem; }
        .cart-row-subtotal { width: 90px; text-align: right; font-weight: 600; }
        .cart-summary { display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-top: 1px solid var(--thread); margin-bottom: 1.5rem; font-weight: 600; }
        @media (max-width: 560px) {
          .cart-row { flex-wrap: wrap; }
          .cart-row-subtotal { text-align: left; }
        }
      `}</style>
    </div>
  );
}
