export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy reveal">
          <span className="eyebrow">★ Transparansi Infrastruktur Publik</span>
          <h1>See Progress.<br /><span className="hl">Ensure Accountability.</span></h1>
          <p className="lead">InfraView membawa warga menyusuri setiap proyek pembangunan —
            dari rencana, progres di lapangan, sampai selesai — dalam satu perjalanan visual yang terbuka untuk semua.</p>
          <div className="hero-ctas">
            <a href="#features" className="btn btn-primary">Mulai Jelajahi ↓</a>
            <a href="#how" className="btn btn-ghost">Cara Kerjanya</a>
          </div>
          <div className="hero-stats">
            <div><b>100%</b><span>Proyek terpantau</span></div>
            <div><b>Real-time</b><span>Progres & dokumentasi</span></div>
            <div><b>2 arah</b><span>Warga ↔ Dinas PUPR</span></div>
          </div>
        </div>
        <div className="hero-stage parallax-fg reveal">
          <div className="stage-card">
            <div className="stage-head"><span className="pulse-dot" /> Proyek Berjalan — Jembatan Kaliwungu</div>
            <div className="stage-bar"><i style={{ width: '68%' }} /></div>
            <div className="stage-row"><span>Realisasi fisik</span><b>68%</b></div>
            <div className="stage-row"><span>Target selesai</span><b>Des 2026</b></div>
            <div className="stage-photos"><span>📷 Foto</span><span>🎥 Video</span><span>📍 Lokasi</span></div>
          </div>
          <div className="bubble bubble-report reveal">🛣️ “Jalan berlubang di Jl. Merdeka”<small>Laporan warga • Dalam penanganan</small></div>
          <div className="bubble bubble-ok reveal">✅ Laporan terverifikasi<small>Dinas PUPR • Selesai</small></div>
        </div>
      </div>
      <div className="scroll-hint">Scroll untuk berjalan <span>↓</span></div>
    </section>
  );
}
