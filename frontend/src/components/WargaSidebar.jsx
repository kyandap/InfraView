import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/global.css';

export default function WargaSidebar({ isOpen = false, onClose = () => {} }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  const menuItems = [
    { label: 'Dashboard', to: '/dashboard/warga' },
    { label: 'Proyek Pembangunan', to: '/proyek' },
    { label: 'Buat Laporan', to: '/laporan/buat' },
    { label: 'Laporan Saya', to: '/laporan' },
    { label: 'Profil', to: '/profil' },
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
      <nav className={`warga-sidebar ${isOpen ? 'open' : ''}`} aria-label="Menu Warga">
        <div className="sidebar-brand">
          <Link to="/" className="sidebar-brand-link" onClick={onClose}>
            <div className="sidebar-brand-mark">IV</div>
            <span>Infra<b>View</b></span>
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

        <ul className="sidebar-nav">
          {menuItems.map((item) => {
            const isActive =
              item.to === '/laporan'
                ? path === '/laporan' || (path.startsWith('/laporan/') && path !== '/laporan/buat')
                : path === item.to || (item.to !== '/dashboard/warga' && path.startsWith(item.to + '/'));

            return (
              <li key={item.to} className={`sidebar-item ${isActive ? 'active' : ''}`}>
                <Link to={item.to} className="sidebar-link" onClick={onClose}>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>
    </>
  );
}
