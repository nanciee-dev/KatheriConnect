import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProductsByWeaver } from '../../api/productApi';
import LoadingWeave from '../../components/LoadingWeave';

export default function DashboardHome() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProductsByWeaver(user.userId)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [user.userId]);

  if (loading) return <LoadingWeave label="Loading your dashboard" />;

  const active = products.filter((p) => p.active);
  const lowStock = active.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 3);
  const outOfStock = active.filter((p) => p.stockQuantity === 0);

  return (
    <div>
      <h1>Overview</h1>
      <p>Welcome back, {user.fullName.split(' ')[0]}. Here's how your storefront looks today.</p>

      <div className="stat-grid">
        <StatCard label="Active listings" value={active.length} />
        <StatCard label="Low stock" value={lowStock.length} tone="mustard" />
        <StatCard label="Out of stock" value={outOfStock.length} tone="maroon" />
      </div>

      {products.length === 0 && (
        <div className="empty-state">
          <p>You haven't listed anything yet.</p>
          <Link to="/weaver/products/new" className="btn btn-primary">List your first piece</Link>
        </div>
      )}

      {(lowStock.length > 0 || outOfStock.length > 0) && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Needs attention</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[...outOfStock, ...lowStock].map((p) => (
              <Link key={p.id} to={`/weaver/products/${p.id}/edit`} className="card" style={{ padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', color: 'var(--ink)' }}>
                <span>{p.name}</span>
                <span className="mono" style={{ color: p.stockQuantity === 0 ? 'var(--maroon)' : 'var(--mustard-deep)' }}>
                  {p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} left`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin: 1.5rem 0 2rem; }
      `}</style>
    </div>
  );
}

function StatCard({ label, value, tone }) {
  const colors = {
    default: 'var(--indigo)',
    mustard: 'var(--mustard-deep)',
    maroon: 'var(--maroon)',
  };
  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div className="mono" style={{ fontSize: '2rem', fontWeight: 500, color: colors[tone] || colors.default }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: '0.25rem' }}>{label}</div>
    </div>
  );
}
