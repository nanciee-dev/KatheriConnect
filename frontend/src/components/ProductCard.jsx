import { Link } from 'react-router-dom';
import './ProductCard.css';

const CATEGORY_LABELS = {
  COTTON_SAREE: 'Cotton Saree',
  SILK_SAREE: 'Silk Saree',
  COTTON_FABRIC: 'Cotton Fabric',
  SILK_FABRIC: 'Silk Fabric',
  STOLE_DUPATTA: 'Stole / Dupatta',
  HOME_TEXTILE: 'Home Textile',
  OTHER: 'Other',
};

export default function ProductCard({ product }) {
  const lowStock = product.stockQuantity > 0 && product.stockQuantity <= 3;
  const outOfStock = product.stockQuantity === 0;

  return (
    <Link to={`/products/${product.id}`} className="product-card card">
      <div className="product-card-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="product-card-placeholder">
            <WeaveIcon />
          </div>
        )}
        {outOfStock && <span className="product-card-tag product-card-tag-out">Out of stock</span>}
        {!outOfStock && lowStock && <span className="product-card-tag product-card-tag-low">Only {product.stockQuantity} left</span>}
      </div>
      <div className="product-card-body">
        <span className="eyebrow">{CATEGORY_LABELS[product.category] || product.category}</span>
        <h3 className="product-card-name">{product.name}</h3>
        {product.region && <p className="product-card-region">{product.region}</p>}
        <div className="product-card-price mono">₹{Number(product.price).toLocaleString('en-IN')}</div>
      </div>
    </Link>
  );
}

function WeaveIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" opacity="0.3">
      {[6, 14, 22, 30, 38].map((x) => (
        <line key={x} x1={x} y1="4" x2={x} y2="44" stroke="#1D3557" strokeWidth="1.5" />
      ))}
      {[12, 24, 36].map((y) => (
        <line key={y} x1="0" y1={y} x2="48" y2={y} stroke="#C68A2E" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
