import { Search, Compass, Lightbulb } from 'lucide-react';

export default function About() {
  return (
    <section id="about" className="about">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">02 | Mengapa InfraView?</span>
          <h2>Pembangunan yang bisa <span className="hl">dipantau siapa saja.</span></h2>
          <p>Selama ini, masyarakat sering kesulitan mengetahui proyek pembangunan yang sedang berjalan dan perkembangannya. Melalui InfraView, semua informasi proyek bisa dilihat dengan mudah dalam satu tempat.</p>
        </div>
        <div className="about-grid">
          <article className="panel reveal"><span className="panel-ico"><Search size={28} /></span><h3>Masalahnya</h3><p>Informasi proyek masih tersebar, perkembangan pembangunan sulit diketahui, dan laporan kerusakan sering tidak mendapat kabar.</p></article>
          <article className="panel panel-hi reveal"><span className="panel-ico"><Compass size={28} /></span><h3>Jawabannya</h3><p>Satu platform: jelajahi proyek, ikuti progres dengan foto & video, laporkan kerusakan, dan pantau tindak lanjutnya.</p><span className="panel-tag">Warga ↔ Dinas PUPR</span></article>
          <article className="panel reveal"><span className="panel-ico"><Lightbulb size={28} /></span><h3>Hasilnya</h3><p>Transparansi menumbuhkan kepercayaan dan kepercayaan membuat kota dibangun bersama.</p></article>
        </div>
        <div className="signpost reveal" aria-hidden="true">
          <span>Lihat Lokasi<br />Proyek</span><span className="sign-arrow">→</span><span>Pantau<br />Progres</span><span className="sign-arrow">→</span><span>Laporkan<br />Kerusakan</span><span className="sign-arrow">→</span><span>Selesai ✓</span>
        </div>
      </div>
    </section>
  );
}