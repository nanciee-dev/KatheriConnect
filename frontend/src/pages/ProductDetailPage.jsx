import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById } from '../api/productApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import LoadingWeave from '../components/LoadingWeave';
import WeaveDivider from '../components/WeaveDivider';
import './ProductDetailPage.css';

const CATEGORY_LABELS = {
  COTTON_SAREE: 'Cotton Saree',
  SILK_SAREE: 'Silk Saree',
  COTTON_FABRIC: 'Cotton Fabric',
  SILK_FABRIC: 'Silk Fabric',
  STOLE_DUPATTA: 'Stole / Dupatta',
  HOME_TEXTILE: 'Home Textile',
  OTHER: 'Other',
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isBuyer } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    getProductById(id)
      .then(setProduct)
      .catch(() => setError('This product could not be found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page container"><LoadingWeave label="Fetching the piece" /></div>;
  if (error) return <div className="page container"><div className="alert alert-error">{error}</div></div>;
  if (!product) return null;

  const outOfStock = product.stockQuantity === 0;

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="page">
      <div className="container">
        <div className="product-detail">
          <div className="product-detail-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="product-detail-placeholder">
                <svg width="90" height="90" viewBox="0 0 48 48" opacity="0.25">
                  {[6, 14, 22, 30, 38].map((x) => <line key={x} x1={x} y1="4" x2={x} y2="44" stroke="#1D3557" strokeWidth="1.5" />)}
                  {[12, 24, 36].map((y) => <line key={y} x1="0" y1={y} x2="48" y2={y} stroke="#C68A2E" strokeWidth="1.5" />)}
                </svg>
              </div>
            )}
          </div>

          <div className="product-detail-info">
            <span className="eyebrow">{CATEGORY_LABELS[product.category] || product.category}</span>
            <h1>{product.name}</h1>
            {product.region && <p style={{ color: 'var(--ink-soft)' }}>Woven in {product.region}{product.weaveType ? ` · ${product.weaveType} weave` : ''}</p>}

            <div className="mono" style={{ fontSize: '1.75rem', color: 'var(--maroon)', margin: '1rem 0' }}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </div>

            {product.description && <p>{product.description}</p>}

            <WeaveDivider compact />

            <p className="mono" style={{ fontSize: '0.85rem' }}>
              {outOfStock ? 'Out of stock' : `${product.stockQuantity} in stock`}
            </p>

            {!isAuthenticated && (
              <p style={{ fontSize: '0.9rem' }}>
                <Link to="/login" style={{ color: 'var(--maroon)', fontWeight: 600 }}>Sign in</Link> as a buyer to add this to your cart.
              </p>
            )}

            {isAuthenticated && !isBuyer && (
              <div className="alert" style={{ background: 'var(--ivory-deep)', color: 'var(--ink-soft)' }}>
                Weaver accounts browse the catalog but purchase as a buyer account.
              </div>
            )}

            {isAuthenticated && isBuyer && !outOfStock && (
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '1rem' }}>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  style={{ width: 80, padding: '0.65rem', border: '1px solid var(--thread)', borderRadius: 4 }}
                >
                  {Array.from({ length: Math.min(product.stockQuantity, 10) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <button className="btn btn-accent" onClick={handleAddToCart}>
                  {added ? 'Added ✓' : 'Add to cart'}
                </button>
                <button className="btn btn-outline" onClick={() => { handleAddToCart(); navigate('/cart'); }}>
                  Buy now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
