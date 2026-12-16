import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import '../styles/global.css';
import PuprSidebar from './PuprSidebar';

export default function PuprLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="warga-layout">
      <PuprSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="warga-main">
        <header className="warga-mobile-bar">
          <button
            type="button"
            className="warga-burger"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu navigasi"
          >
            ☰
          </button>
          <Link to="/dashboard/pupr" className="warga-mobile-brand">
            <span className="sidebar-brand-mark">IV</span>
            <span>InfraView PUPR</span>
          </Link>
        </header>
        <div className="warga-wrap">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
