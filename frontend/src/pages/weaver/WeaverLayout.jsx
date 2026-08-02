import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './WeaverLayout.css';

export default function WeaverLayout() {
  const { user } = useAuth();

  return (
    <div className="page container weaver-layout">
      <aside className="weaver-sidebar">
        <span className="eyebrow">Weaver Dashboard</span>
        <h3 style={{ marginBottom: '1.5rem' }}>{user.fullName}</h3>
        <nav className="weaver-nav">
          <NavLink to="/weaver" end>Overview</NavLink>
          <NavLink to="/weaver/products">My Products</NavLink>
          <NavLink to="/weaver/products/new">List New Piece</NavLink>
        </nav>
      </aside>
      <div className="weaver-content">
        <Outlet />
      </div>
    </div>
  );
}
