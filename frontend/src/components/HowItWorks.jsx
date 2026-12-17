import { Eye, Construction, Camera, CheckCircle2, MapPin } from 'lucide-react';

const steps = [
  ['1', <Eye size={26} />, 'Lihat Proyek', 'Warga membuka daftar & peta proyek pembangunan di sekitarnya.'],
  ['2', <Construction size={26} />, 'Ikuti Progres', 'Pantau perbandingan target–realisasi plus foto & video terbaru dari lapangan.'],
  ['3', <Camera size={26} />, 'Kirim Laporan', 'Temukan kerusakan? Kirim laporan dengan foto, deskripsi, dan lokasi kejadian.'],
  ['4', <CheckCircle2 size={26} />, 'Ditangani PUPR', 'Dinas PUPR memverifikasi, menindaklanjuti, dan memperbarui status laporanmu.'],
];
export default function HowItWorks() {
  return (
    <section id="how" className="how">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">04 | How It Works</span>
          <h2>Dari jalan rusak,<br />sampai <span className="hl">jalan membaik.</span></h2>
        </div>
        <ol className="steps">
          {steps.map(([n, ico, t, d]) => (
            <li key={n} className="step reveal">
              <span className="step-n">{n}</span><span className="step-ico">{ico}</span>
              <h3>{t}</h3><p>{d}</p>
            </li>
          ))}
        </ol>
        <div className="chat-mock reveal" aria-hidden="true">
          <div className="chat user">
            Min, lampu di Jl. Melati mati 3 hari
            <small>
              <MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              Jl. Melati No. 12 • foto terlampir
            </small>
          </div>
          <div className="chat officer">
            Terima kasih laporannya! Sudah kami teruskan ke tim lapangan. Status: <b>dalam penanganan</b>{' '}
            <Construction size={14} style={{ display: 'inline', verticalAlign: '-2px', marginLeft: 2 }} />
            <small>Petugas Dinas PUPR</small>
          </div>
        </div>
      </div>
    </section>
  );
}