import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import './WargaNavbar.css';

export default function WargaNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { label: 'Transparency Dashboard', to: '/dashboard/warga' },
    { label: 'Project Explorer', to: '/proyek' },
    { label: 'Laporan Saya', to: '/laporan' },
    { label: 'Profil', to: '/profil' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('infraview_token');
    localStorage.removeItem('infraview_user');
    navigate('/login');
  };

  return (
    <header className="warga-topbar">
      <div className="warga-topbar-inner">
        <Link to="/dashboard/warga" className="warga-brand" onClick={() => setMenuOpen(false)}>
          <span className="warga-brand-badge">IV</span>
          <div className="warga-brand-text">
            <span className="warga-brand-title">INFRA<b>VIEW</b></span>
            <span className="warga-brand-sub">See Progress. Ensure Accountability.</span>
          </div>
        </Link>

        <nav className={`warga-nav-links ${menuOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `warga-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="warga-mobile-actions">
            <Link to="/laporan/buat" className="warga-btn-report" onClick={() => setMenuOpen(false)}>
              + Lapor Kerusakan
            </Link>
            <button type="button" className="warga-btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>

        <div className="warga-topbar-actions">
          <Link to="/laporan/buat" className="warga-btn-report">
            + Lapor Kerusakan
          </Link>
          <button type="button" className="warga-btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <button
          type="button"
          className="warga-burger"
          aria-label="Toggle Menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}
