import { Map, TrendingUp, MessageSquare, BarChart3 } from 'lucide-react';

const feats = [
  ['01', <Map size={28} />, 'Project Explorer', 'Medical Monitoring', 'Jelajahi proyek berdasarkan lokasi, kategori, dan status pengerjaan — semua pembangunan kota dalam satu peta.'],
  ['02', <TrendingUp size={28} />, 'Project Progress Tracking', 'Infrastructure Monitoring', 'Bandingkan target vs realisasi pembangunan, lengkap dengan dokumentasi foto & video berkala sebagai bukti progres.'],
  ['03', <MessageSquare size={28} />, 'Public Reporting', 'Public Communication', 'Laporkan jalan berlubang, selokan mampet, lampu mati — sertakan foto, deskripsi, dan lokasi. Terhubung langsung dengan petugas.'],
  ['04', <BarChart3 size={28} />, 'Transparency Dashboard', 'Transparent Information', 'Visualisasi anggaran, progres, dan statistik laporan masyarakat untuk akuntabilitas publik yang nyata.'],
];
export default function Features() {
  return (
    <section id="features" className="features">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">03 | Features</span>
          <h2>Empat pemberhentian <span className="hl">di sepanjang jalan.</span></h2>
          <p>Setiap fitur adalah satu halte dalam perjalanan menuju kota yang transparan.</p>
        </div>
        <div className="feat-list">
          {feats.map(([n, ico, title, alt, desc], i) => (
            <article key={n} className={`feat reveal ${i % 2 ? 'flip' : ''}`}>
              <div className="feat-num" aria-hidden="true">{n}</div>
              <div className="feat-ico">{ico}</div>
              <div>
                <span className="feat-alt">{alt}</span>
                <h3>{title}</h3><p>{desc}</p>
              </div>
              <span className="feat-route" aria-hidden="true" />
            </article>
          ))}
        </div>
        <div className="tracking reveal">
          <b>Report Tracking</b>
          <span>Menunggu verifikasi</span>→<span>Diteruskan ke instansi</span>→<span>Dalam penanganan</span>→<span className="done">Selesai ✓</span>
        </div>
      </div>
    </section>
  );
}