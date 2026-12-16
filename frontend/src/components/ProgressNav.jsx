import { useEffect, useState } from 'react';
const items = [['01', '#home', 'Home'], ['02', '#about', 'About'], ['03', '#features', 'Features'], ['04', '#how', 'How It Works'], ['05', '#cta', 'Start']];
export default function ProgressNav() {
  const [active, setActive] = useState('#home');
  useEffect(() => {
    const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive('#' + e.target.id); }), { threshold: 0.3 });
    items.forEach(([, h]) => { const el = document.querySelector(h); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);
  return (
    <nav className="progress-nav" aria-label="Journey progress">
      {items.map(([n, h, label]) => (
        <a key={h} href={h} className={`pnav ${active === h ? 'active' : ''}`} aria-label={label}>
          <span className="pnav-num">{n}</span><span className="pnav-dot" /><span className="pnav-label">{label}</span>
        </a>
      ))}
    </nav>
  );
}
