import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section id="cta" className="cta">
      <div className="wrap cta-card reveal">
        <span className="eyebrow">05 — Kota Selesai, Cerita Berlanjut</span>
        <h2>Lihat kotamu tumbuh.<br /><span className="hl">Bangun bersama, transparan.</span></h2>
        <p>Bergabunglah dengan warga yang memantau pembangunan dan melaporkan kerusakan — agar setiap jalan, jembatan, dan selokan selesai dengan benar.</p>
        <div className="hero-ctas center">
          <Link to="/register" className="btn btn-pink">Buat Akun — Get Started</Link>
          <Link to="/login" className="btn btn-ghost">Login</Link>
        </div>
      </div>
    </section>
  );
}
