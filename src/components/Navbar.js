import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const levelColor = { Beginner: '#10b981', Intermediate: '#f59e0b', Advanced: '#6366f1' };

  return (
    <nav className="navbar">
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <div className="nav-logo-icon">🤖</div>
          <div className="nav-logo-text">
            <span>AI</span><span>Tutor</span>
          </div>
        </Link>

        {/* Links */}
        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end className={({isActive}) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>
            <i className="fas fa-home" /> Dashboard
          </NavLink>
          <NavLink to="/tutor" className={({isActive}) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>
            <i className="fas fa-comments" /> Text Chat
          </NavLink>
          <NavLink to="/speak" className={({isActive}) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>
            <i className="fas fa-microphone" /> Speaking
          </NavLink>
          <NavLink to="/progress" className={({isActive}) => isActive ? 'active' : ''} onClick={() => setOpen(false)}>
            <i className="fas fa-chart-line" /> Progress
          </NavLink>
        </div>

        {/* User */}
        <div className="nav-user">
          <div className="nav-streak">
            <span>🔥</span>
            <span>{user.streak || 0}</span>
          </div>
          <div className="nav-level" style={{ color: levelColor[user.level] || '#6366f1' }}>
            {user.level || 'Beginner'}
          </div>
          <div className="nav-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
          <button className="nav-logout" onClick={handleLogout} title="Logout">
            <i className="fas fa-sign-out-alt" />
          </button>
        </div>

        {/* Hamburger */}
        <button className="nav-hamburger" onClick={() => setOpen(!open)}>
          <i className={`fas ${open ? 'fa-times' : 'fa-bars'}`} />
        </button>
      </div>
    </nav>
  );
}
