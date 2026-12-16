const steps = [
  ['1', '👀', 'Lihat Proyek', 'Warga membuka daftar & peta proyek pembangunan di sekitarnya.'],
  ['2', '🚧', 'Ikuti Progres', 'Pantau perbandingan target–realisasi plus foto & video terbaru dari lapangan.'],
  ['3', '📸', 'Kirim Laporan', 'Temukan kerusakan? Kirim laporan dengan foto, deskripsi, dan lokasi kejadian.'],
  ['4', '✅', 'Ditangani PUPR', 'Dinas PUPR memverifikasi, menindaklanjuti, dan memperbarui status laporanmu.'],
];
export default function HowItWorks() {
  return (
    <section id="how" className="how">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">04 — How It Works</span>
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
          <div className="chat user">Min, lampu di Jl. Melati mati 3 hari 🙏<small>📍 Jl. Melati No. 12 • foto terlampir</small></div>
          <div className="chat officer">Terima kasih laporannya! Sudah kami teruskan ke tim lapangan. Status: <b>dalam penanganan</b> 🚧<small>Petugas Dinas PUPR</small></div>
        </div>
      </div>
    </section>
  );
}
