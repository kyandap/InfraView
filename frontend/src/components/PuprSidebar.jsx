import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/global.css';

const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  projects: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 20h20" />
      <path d="M5 20V8l7-5 7 5v12" />
      <path d="M9 20v-6h6v6" />
    </svg>
  ),
  create: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  reports: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </svg>
  ),
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  ),
  logout: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
};

export default function PuprSidebar({ isOpen = false, onClose = () => {} }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  const menuItems = [
    { label: 'Dashboard', to: '/dashboard/pupr', icon: icons.dashboard },
    { label: 'Kelola Proyek', to: '/pupr/proyek', icon: icons.projects },
    { label: 'Tambah Proyek', to: '/pupr/proyek/buat', icon: icons.create },
    { label: 'Laporan Masuk', to: '/pupr/laporan', icon: icons.reports },
    { label: 'Profil Petugas', to: '/pupr/profil', icon: icons.profile },
  ];

  const handleLogout = () => {
    localStorage.removeItem('infraview_token');
    localStorage.removeItem('infraview_user');
    onClose();
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <nav className={`warga-sidebar ${isOpen ? 'open' : ''}`} aria-label="Menu Dinas PUPR">
        <div className="sidebar-brand">
          <Link to="/dashboard/pupr" className="sidebar-brand-link" onClick={onClose}>
            <div className="sidebar-brand-mark">
              <img
                src="/images/logo.png"
                alt="Logo InfraView"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <div className="sidebar-brand-text">
              <span>Infra<b>View</b></span>
              <small>Portal PUPR</small>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>

        <div className="sidebar-section-label">Menu Utama</div>
        <ul className="sidebar-nav">
          {menuItems.map((item) => {
            const isActive =
              item.to === '/pupr/proyek'
                ? path === '/pupr/proyek' || (path.startsWith('/pupr/proyek/') && path !== '/pupr/proyek/buat')
                : path === item.to || (item.to !== '/dashboard/pupr' && path.startsWith(item.to + '/'));

            return (
              <li key={item.to} className={`sidebar-item ${isActive ? 'active' : ''}`}>
                <Link to={item.to} className="sidebar-link" onClick={onClose}>
                  <span className="sidebar-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <span className="sidebar-icon">{icons.logout}</span>
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
}