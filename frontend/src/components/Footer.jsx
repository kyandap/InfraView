import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <div>
          <a href="#home" className="brand">
            <img
              src="/images/logo.png"
              alt="InfraView Logo"
              className="brand-mark-img"
            />
            <span>Infra<b>View</b></span>
          </a>
          <p>See Progress. Ensure Accountability.<br />Platform transparansi infrastruktur bersama Dinas PUPR.</p>
        </div>
        <nav><b>Jelajahi</b><a href="#home">Home</a><a href="#about">About</a><a href="#features">Features</a><a href="#how">How It Works</a></nav>
        <nav><b>Akun</b><Link to="/login">Login</Link><Link to="/register">Get Started</Link></nav>
        <div><b>Untuk</b><p>Warga — pantau & laporkan<br />Dinas PUPR — kelola & tindaklanjuti</p></div>
      </div>
      <div className="wrap foot-base">
        <span>© 2026 InfraView</span>
        <span>
          <Building2 size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
          Dari warga, untuk kota yang lebih baik.
        </span>
      </div>
    </footer>
  );
}