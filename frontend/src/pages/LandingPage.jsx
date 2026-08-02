import { useEffect, useState } from 'react';
import { getAllProducts, getProductsByCategory } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import WeaveDivider from '../components/WeaveDivider';
import LoadingWeave from '../components/LoadingWeave';
import './LandingPage.css';

const CATEGORIES = [
  { value: '', label: 'All pieces' },
  { value: 'COTTON_SAREE', label: 'Cotton Sarees' },
  { value: 'SILK_SAREE', label: 'Silk Sarees' },
  { value: 'COTTON_FABRIC', label: 'Cotton Fabric' },
  { value: 'SILK_FABRIC', label: 'Silk Fabric' },
  { value: 'STOLE_DUPATTA', label: 'Stoles & Dupattas' },
  { value: 'HOME_TEXTILE', label: 'Home Textile' },
];

export default function LandingPage() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetcher = category ? getProductsByCategory(category) : getAllProducts();
    fetcher
      .then((data) => { if (!cancelled) setProducts(data); })
      .catch(() => { if (!cancelled) setError('Could not load the catalog. Is the API Gateway running?'); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [category]);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <span className="eyebrow">Direct from the loom</span>
          <h1>Handloom textiles, bought straight from the weavers who make them.</h1>
          <p className="hero-sub">
            No middlemen, no markup layers — every piece here is listed by the weaver themselves,
            from the region it was woven in to the price it sells at.
          </p>
        </div>
        <HeroWeave />
      </section>

      <WeaveDivider />

      <section className="container">
        <div className="catalog-header">
          <h2>Browse the catalog</h2>
          <div className="catalog-filters">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                className={`chip ${category === c.value ? 'chip-active' : ''}`}
                onClick={() => setCategory(c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {loading && <LoadingWeave label="Gathering the catalog" />}
        {error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && products.length === 0 && (
          <div className="empty-state">
            <p>No pieces here yet. Weavers are still setting up their looms.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function HeroWeave() {
  return (
    <svg className="hero-weave" width="100%" height="90" viewBox="0 0 900 90" preserveAspectRatio="none">
      {Array.from({ length: 45 }).map((_, i) => (
        <line key={`w${i}`} x1={i * 20 + 4} y1="10" x2={i * 20 + 4} y2="80" stroke="#1D3557" strokeWidth="1.2" opacity="0.18" />
      ))}
      {[24, 45, 66].map((y, i) => (
        <line key={`h${i}`} x1="0" y1={y} x2="900" y2={y} stroke="#C68A2E" strokeWidth="1.4" opacity="0.35" />
      ))}
    </svg>
  );
}
