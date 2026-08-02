import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, isWeaver, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-mark">
            <svg width="16" height="16" viewBox="0 0 16 16">
              <line x1="3" y1="1" x2="3" y2="15" stroke="currentColor" strokeWidth="1.2" />
              <line x1="8" y1="1" x2="8" y2="15" stroke="currentColor" strokeWidth="1.2" />
              <line x1="13" y1="1" x2="13" y2="15" stroke="currentColor" strokeWidth="1.2" />
              <line x1="1" y1="5" x2="15" y2="5" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
              <line x1="1" y1="11" x2="15" y2="11" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
            </svg>
          </span>
          <span>KaithariConnect</span>
        </Link>

        <nav className="navbar-links">
          <Link to="/">Storefront</Link>

          {isAuthenticated && isWeaver && <Link to="/weaver">Weaver Dashboard</Link>}
          {isAuthenticated && !isWeaver && <Link to="/orders">My Orders</Link>}

          {isAuthenticated && !isWeaver && (
            <Link to="/cart" className="navbar-cart">
              Cart
              {totalItems > 0 && <span className="navbar-cart-count">{totalItems}</span>}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="navbar-user">
              <span className="navbar-user-name">{user.fullName.split(' ')[0]}</span>
              <button className="btn btn-outline" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="navbar-user">
              <Link to="/login" className="btn btn-outline">Log in</Link>
              <Link to="/register" className="btn btn-primary">Join</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
