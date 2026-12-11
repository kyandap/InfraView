
import { ArrowRight, MapPin, Menu } from 'lucide-react'
import './LandingPage.css'

function LandingPage() {
  return (
    <main className="landing-page">
      <nav className="navbar">
        <a href="/" className="navbar-logo">
          <span className="logo-icon">I</span>
          <span>Infra<span>View</span></span>
        </a>

        <div className="navbar-links">
          <a href="#beranda">Beranda</a>
          <a href="#tentang">Tentang</a>
          <a href="#proyek">Proyek</a>
          <a href="#laporan">Laporan</a>
        </div>

        <div className="navbar-actions">
          <a href="/login" className="login-link">Masuk</a>
          <a href="/register" className="navbar-button">
            Daftar <ArrowRight size={16} />
          </a>
        </div>

        <button className="mobile-menu" aria-label="Buka menu">
          <Menu size={24} />
        </button>
      </nav>

      <section className="hero" id="beranda">
        <div className="hero-content">
          <div className="hero-label">
            <MapPin size={15} />
            <span>MEMBANGUN KOTA BERSAMA</span>
          </div>

          <h1>
            Pantau Pembangunan,
            <span> Suarakan Perubahan.</span>
          </h1>

          <p>
            Kenali perkembangan infrastruktur di sekitarmu.
            Pantau proyek pembangunan dan sampaikan laporan
            untuk lingkungan yang lebih baik.
          </p>

          <div className="hero-actions">
            <a href="#proyek" className="primary-button">
              Jelajahi Proyek <ArrowRight size={18} />
            </a>

            <a href="#laporan" className="secondary-button">
              Buat Laporan
            </a>
          </div>

          <div className="hero-caption">
            <span className="caption-line"></span>
            <span>TRANSPARANSI · PARTISIPASI · KOLABORASI</span>
          </div>
        </div>

        <div className="hero-bottom">
          <span>INFRASTRUCTURE FOR EVERYONE.</span>
          <span>ACEH, INDONESIA © 2026</span>
        </div>
      </section>
    </main>
  )
}

export default LandingPage
