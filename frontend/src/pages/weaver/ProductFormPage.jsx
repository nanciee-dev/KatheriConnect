import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, createProduct, updateProduct } from '../../api/productApi';
import LoadingWeave from '../../components/LoadingWeave';

const CATEGORIES = [
  'COTTON_SAREE', 'SILK_SAREE', 'COTTON_FABRIC', 'SILK_FABRIC', 'STOLE_DUPATTA', 'HOME_TEXTILE', 'OTHER',
];

const emptyForm = {
  name: '',
  description: '',
  category: 'COTTON_SAREE',
  weaveType: '',
  region: '',
  price: '',
  stockQuantity: '',
  imageUrl: '',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    getProductById(id)
      .then((p) => setForm({
        name: p.name,
        description: p.description || '',
        category: p.category,
        weaveType: p.weaveType || '',
        region: p.region || '',
        price: p.price,
        stockQuantity: p.stockQuantity,
        imageUrl: p.imageUrl || '',
      }))
      .catch(() => setError('Could not load this product.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      ...form,
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
    };
    try {
      if (isEdit) {
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }
      navigate('/weaver/products');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this listing. Check the fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingWeave label="Loading listing" />;

  return (
    <div>
      <h1>{isEdit ? 'Edit listing' : 'List a new piece'}</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="form-card" style={{ margin: 0, maxWidth: 560 }} onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" required value={form.name} onChange={handleChange} placeholder="e.g. Kanchipuram Silk Saree" />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={3} value={form.description} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="weaveType">Weave type</label>
            <input id="weaveType" name="weaveType" value={form.weaveType} onChange={handleChange} placeholder="e.g. Ikat" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="region">Region</label>
          <input id="region" name="region" value={form.region} onChange={handleChange} placeholder="e.g. Erode, Tamil Nadu" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="field">
            <label htmlFor="price">Price (₹)</label>
            <input id="price" name="price" type="number" min="0.01" step="0.01" required value={form.price} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="stockQuantity">Stock quantity</label>
            <input id="stockQuantity" name="stockQuantity" type="number" min="0" required value={form.stockQuantity} onChange={handleChange} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="imageUrl">Image URL</label>
          <input id="imageUrl" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://…" />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'List piece'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/weaver/products')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
