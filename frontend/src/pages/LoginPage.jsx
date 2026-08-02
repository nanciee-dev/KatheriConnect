import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeaveDivider from '../components/WeaveDivider';

export default function LoginPage() {
  const { login, authLoading, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(form.email, form.password);
      const redirectTo = location.state?.from?.pathname || (response.role === 'WEAVER' ? '/weaver' : '/');
      navigate(redirectTo, { replace: true });
    } catch {
      // authError is already set by the context
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 480 }}>
        <span className="eyebrow" style={{ textAlign: 'center', display: 'block' }}>Welcome back</span>
        <h1 style={{ textAlign: 'center' }}>Sign in</h1>
        <WeaveDivider compact />

        <div className="form-card">
          {authError && <div className="alert alert-error">{authError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={authLoading}>
              {authLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: 0, fontSize: '0.9rem' }}>
            New to KaithariConnect? <Link to="/register" style={{ color: 'var(--maroon)', fontWeight: 600 }}>Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
