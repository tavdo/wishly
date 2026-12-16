import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const nav = [
  { to: '/', label: 'მთავარი', end: true },
  { to: '/explore', label: 'სურვილები' },
  { to: '/completed', label: 'შესრულებული' },
  { to: '/create', label: 'გაზიარება' },
];

export function Header() {
  const { currentUser, logout, notifications, isAdmin } = useApp();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const unread = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id && !n.read).length
    : 0;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-mark" aria-hidden>
            ◆
          </span>
          <span className="logo-text">WISHLY</span>
        </Link>

        <nav className={`main-nav ${open ? 'open' : ''}`}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {currentUser ? (
            <>
              <Link to="/messages" className="icon-btn" aria-label="მიმოწერა">
                <MessageCircle size={20} />
              </Link>
              <Link
                to="/dashboard?tab=notifications"
                className="icon-btn badge-btn"
                aria-label="შეტყობინებები"
              >
                <Bell size={20} />
                {unread > 0 ? <span className="count-pill">{unread}</span> : null}
              </Link>
              <div className="user-menu-wrap">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm user-trigger"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  <User size={16} />
                  <span className="hide-sm">{currentUser.anonymousUsername}</span>
                </button>
                {menuOpen ? (
                  <div className="user-dropdown">
                    <Link to="/dashboard" onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={16} /> დაფა
                    </Link>
                    <Link to="/create" onClick={() => setMenuOpen(false)}>
                      <Plus size={16} /> ახალი სურვილი
                    </Link>
                    {isAdmin ? (
                      <Link to="/admin" onClick={() => setMenuOpen(false)}>
                        <Shield size={16} /> ადმინი
                      </Link>
                    ) : null}
                    <button type="button" onClick={handleLogout}>
                      <LogOut size={16} /> გამოსვლა
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm hide-sm">
                შესვლა
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                რეგისტრაცია
              </Link>
            </>
          )}
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-label="მენიუ"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
