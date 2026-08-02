import { Link } from 'react-router-dom';
import WeaveDivider from '../components/WeaveDivider';

export default function NotFoundPage() {
  return (
    <div className="page container" style={{ textAlign: 'center' }}>
      <span className="eyebrow">404</span>
      <h1>This thread doesn't lead anywhere.</h1>
      <WeaveDivider compact />
      <p>The page you're looking for isn't on the loom.</p>
      <Link to="/" className="btn btn-primary">Back to the storefront</Link>
    </div>
  );
}
