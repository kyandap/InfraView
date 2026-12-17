import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const links = [
    ['Home', '#home'],
    ['About', '#about'],
    ['Features', '#features'],
    ['How It Works', '#how'],
  ];

  return (
    <header className={`nav ${scrolled ? 'nav-solid' : ''}`}>
      <div className="wrap nav-inner">
        <a href="#home" className="brand">
          <img
            src="/images/logo.png"
            alt="InfraView Logo"
            className="brand-mark-img"
          />
          <span>Infra<b>View</b></span>
        </a>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map(([t, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)}>
              {t}
            </a>
          ))}
        </nav>
        <span className="nav-actions">
          <Link className="nav-login" to="/login">Login</Link>
          <Link className="btn btn-primary nav-cta" to="/register">Get Started</Link>
        </span>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}