export default function About() {
  return (
    <section id="about" className="about">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">02 — Why InfraView</span>
          <h2>Pembangunan yang bisa <span className="hl">dilihat semua orang.</span></h2>
          <p>Selama ini warga sulit tahu proyek apa yang sedang dikerjakan, sejauh apa progresnya, dan ke mana anggaran berjalan. InfraView membuka semua itu — satu peta, satu cerita, untuk setiap warga.</p>
        </div>
        <div className="about-grid">
          <article className="panel reveal"><span className="panel-ico">🕵️</span><h3>Masalahnya</h3><p>Informasi proyek tersebar, progres tak terlihat, dan laporan kerusakan sering berhenti tanpa kabar.</p></article>
          <article className="panel panel-hi reveal"><span className="panel-ico">🧭</span><h3>Jawabannya</h3><p>Satu platform: jelajahi proyek, ikuti progres dengan foto & video, laporkan kerusakan, dan pantau tindak lanjutnya.</p><span className="panel-tag">Warga ↔ Dinas PUPR</span></article>
          <article className="panel reveal"><span className="panel-ico">💡</span><h3>Hasilnya</h3><p>Transparansi menumbuhkan kepercayaan — dan kepercayaan membuat kota dibangun bersama.</p></article>
        </div>
        <div className="signpost reveal" aria-hidden="true">
          <span>Lokasi<br />Proyek</span><span className="sign-arrow">→</span><span>Progres<br />Pembangunan</span><span className="sign-arrow">→</span><span>Laporan<br />Warga</span><span className="sign-arrow">→</span><span>Kota<br />Selesai ✓</span>
        </div>
      </div>
    </section>
  );
}
