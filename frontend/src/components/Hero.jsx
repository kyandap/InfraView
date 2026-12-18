import { Camera, Video, MapPin, AlertTriangle, CheckCircle2, Star } from 'lucide-react';

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy reveal">
          <span className="eyebrow">
            <Star size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
            Transparansi Infrastruktur Publik
          </span>
          <h1>Pantau Progres.<br /><span className="hl">Wujudkan Transparansi.</span></h1>
          <p className="lead">InfraView membantu masyarakat memantau pembangunan, mulai dari rencana, 
            proses pengerjaan, hingga selesai. Semua informasi dapat dilihat secara terbuka.</p>
          <div className="hero-ctas">
            <a href="#features" className="btn btn-primary">Mulai Jelajahi ↓</a>
            <a href="#how" className="btn btn-ghost">Cara Kerjanya</a>
          </div>
          <div className="hero-stats">
            <div><b>100%</b><span>Proyek terpantau</span></div>
            <div><b>Informasi Terbaru</b><span>Progres & dokumentasi</span></div>
            <div><b>2 arah</b><span>Warga ↔ Dinas PUPR</span></div>
          </div>
        </div>
        <div className="hero-stage parallax-fg reveal">
          <div className="stage-card">
            <div className="stage-head"><span className="pulse-dot" /> Proyek Berjalan: Jembatan Kaliwungu</div>
            <div className="stage-bar"><i style={{ width: '68%' }} /></div>
            <div className="stage-row"><span>Progres Pembangunan</span><b>68%</b></div>
            <div className="stage-row"><span>Perkiraan Selesai</span><b>Des 2026</b></div>
            <div className="stage-photos">
              <span><Camera size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />Foto</span>
              <span><Video size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />Video</span>
              <span><MapPin size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />Lokasi</span>
            </div>
          </div>
          <div className="bubble bubble-report reveal">
            <AlertTriangle size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
            “Jalan berlubang di Jl. Merdeka”
            <small>Laporan warga | Dalam penanganan</small>
          </div>
          <div className="bubble bubble-ok reveal">
            <CheckCircle2 size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
            Laporan terverifikasi
            <small>Dinas PUPR | Selesai</small>
          </div>
        </div>
      </div>
      <div className="scroll-hint">Scroll untuk berjalan <span>↓</span></div>
    </section>
  );
}