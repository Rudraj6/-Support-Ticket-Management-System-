import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, CircleHelp } from 'lucide-react';
export default function NotFound() {
  const { user } = useAuth();
  const home = user?.role === 'admin' ? '/admin' : user ? '/dashboard' : '/login';
  return (
    <main className="not-found">
      <span className="not-found-icon">
        <CircleHelp size={30} />
      </span>
      <span className="eyebrow">404 · Not found</span>
      <h1>This page isn’t here.</h1>
      <p>The link may be outdated, or the page may have moved.</p>
      <Link className="button button-primary" to={home}>
        <ArrowLeft size={17} /> Go back home
      </Link>
    </main>
  );
}
