import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProductsByWeaver, deleteProduct } from '../../api/productApi';
import LoadingWeave from '../../components/LoadingWeave';

export default function MyProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    getProductsByWeaver(user.userId)
      .then(setProducts)
      .catch(() => setError('Could not load your products.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [user.userId]);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this listing? It will no longer be visible to buyers.')) return;
    try {
      await deleteProduct(id);
      load();
    } catch {
      setError('Could not remove this listing right now.');
    }
  };

  if (loading) return <LoadingWeave label="Loading your products" />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>My Products</h1>
        <Link to="/weaver/products/new" className="btn btn-accent">+ List new piece</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {products.length === 0 ? (
        <div className="empty-state">
          <p>You haven't listed anything yet.</p>
          <Link to="/weaver/products/new" className="btn btn-primary">List your first piece</Link>
        </div>
      ) : (
        <table className="product-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category.replace(/_/g, ' ')}</td>
                <td className="mono">₹{Number(p.price).toLocaleString('en-IN')}</td>
                <td className="mono" style={{ color: p.stockQuantity === 0 ? 'var(--maroon)' : 'inherit' }}>
                  {p.stockQuantity}
                </td>
                <td>
                  <span className="badge" style={{ background: p.active ? '#DCE9DD' : '#EFE9D8', color: p.active ? '#3D6B4A' : '#5C5248' }}>
                    {p.active ? 'Active' : 'Removed'}
                  </span>
                </td>
                <td className="product-table-actions">
                  <Link to={`/weaver/products/${p.id}/edit`} className="btn btn-outline">Edit</Link>
                  {p.active && <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Remove</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <style>{`
        .product-table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; background: var(--white); border: 1px solid var(--thread); border-radius: 10px; overflow: hidden; }
        .product-table th { text-align: left; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--ink-soft); padding: 0.75rem 1rem; border-bottom: 1px solid var(--thread); background: var(--ivory-deep); }
        .product-table td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--thread-light); font-size: 0.9rem; }
        .product-table-actions { display: flex; gap: 0.5rem; }
      `}</style>
    </div>
  );
}
