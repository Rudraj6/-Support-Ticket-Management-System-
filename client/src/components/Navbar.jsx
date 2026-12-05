import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LifeBuoy, LogOut, Menu, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  async function handleLogout() {
    try {
      await logout();
      toast('You have been logged out.');
      navigate('/login');
    } catch {
      toast('Could not log you out. Please try again.', 'error');
    }
  }
  const home = user?.role === 'admin' ? '/admin' : '/dashboard';
  return (
    <header className="site-header">
      <nav className="nav-container" aria-label="Main navigation">
        <Link className="brand" to={home} onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <LifeBuoy size={19} />
          </span>
          <span>
            support<span className="brand-light">desk</span>
          </span>
        </Link>
        <button
          className="icon-button mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <div className={`nav-links ${open ? 'nav-open' : ''}`}>
          <NavLink
            to={home}
            onClick={() => setOpen(false)}
            className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
          >
            {user?.role === 'admin' ? 'Admin dashboard' : 'My tickets'}
          </NavLink>
          {user?.role !== 'admin' && (
            <Link
              className="button button-primary nav-create"
              to="/tickets/new"
              onClick={() => setOpen(false)}
            >
              <Plus size={17} /> New ticket
            </Link>
          )}
          <span className="nav-user">
            <span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
            <span className="nav-user-name">{user?.name}</span>
          </span>
          <button className="nav-logout" onClick={handleLogout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </nav>
    </header>
  );
}
