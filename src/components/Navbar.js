import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = ({ role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/events', label: 'Events', icon: '🎪' },
    { to: '/my-tickets', label: 'My Tickets', icon: '🎫' },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: '📊' },
    { to: '/admin/events', label: 'Events', icon: '🎪' },
    { to: '/admin/registrations', label: 'Registrations', icon: '📋' },
    { to: '/admin/students', label: 'Students', icon: '👥' },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={role === 'admin' ? '/admin' : '/dashboard'} className="navbar-brand">
          <span className="brand-icon">🎟️</span>
          <span className="brand-text">EventHub</span>
          {role === 'admin' && <span className="brand-badge">Admin</span>}
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <div className="user-menu">
            <div className="user-avatar">{user?.avatar || user?.name?.[0]}</div>
            <div className="user-info">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{user?.role === 'admin' ? 'Administrator' : 'Student'}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
