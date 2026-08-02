import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeaveDivider from '../components/WeaveDivider';

const initialForm = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  weavingRegion: '',
  role: 'BUYER',
};

export default function RegisterPage() {
  const { register, authLoading, authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await register(form);
      navigate(response.role === 'WEAVER' ? '/weaver' : '/', { replace: true });
    } catch {
      // authError already set
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 520 }}>
        <span className="eyebrow" style={{ textAlign: 'center', display: 'block' }}>Join the loom</span>
        <h1 style={{ textAlign: 'center' }}>Create your account</h1>
        <WeaveDivider compact />

        <div className="form-card" style={{ maxWidth: 520 }}>
          {authError && <div className="alert alert-error">{authError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>I am joining as a…</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <RoleOption
                  label="Buyer"
                  description="Browse & buy handloom pieces"
                  selected={form.role === 'BUYER'}
                  onClick={() => setForm({ ...form, role: 'BUYER' })}
                />
                <RoleOption
                  label="Weaver"
                  description="List and sell my handloom work"
                  selected={form.role === 'WEAVER'}
                  onClick={() => setForm({ ...form, role: 'WEAVER' })}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" name="fullName" required value={form.fullName} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required value={form.password} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="address">Address</label>
              <input id="address" name="address" value={form.address} onChange={handleChange} placeholder="Street, city, state" />
            </div>

            {form.role === 'WEAVER' && (
              <div className="field">
                <label htmlFor="weavingRegion">Weaving region</label>
                <input
                  id="weavingRegion"
                  name="weavingRegion"
                  value={form.weavingRegion}
                  onChange={handleChange}
                  placeholder="e.g. Erode, Tamil Nadu"
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={authLoading}>
              {authLoading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: 0, fontSize: '0.9rem' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--maroon)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function RoleOption({ label, description, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        textAlign: 'left',
        padding: '0.85rem 1rem',
        borderRadius: 6,
        border: `1.5px solid ${selected ? 'var(--indigo)' : 'var(--thread)'}`,
        background: selected ? 'var(--indigo)' : 'var(--white)',
        color: selected ? 'var(--white)' : 'var(--ink)',
        cursor: 'pointer',
      }}
    >
      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{label}</div>
      <div style={{ fontSize: '0.75rem', opacity: 0.85, marginTop: 2 }}>{description}</div>
    </button>
  );
}
