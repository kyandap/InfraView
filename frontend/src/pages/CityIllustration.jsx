/* ------------------------------------------------------------------
   Kota siang hari bergaya latar film anime, dengan Monas sebagai landmark.
   Semua animasi memakai CSS di dalam SVG ini (prefix "cz-").
   Bagian penting (jalan, kendaraan, Monas) sengaja ditaruh di area tengah
   (sekitar y 230-690) supaya tidak terpotong oleh hero.
------------------------------------------------------------------- */

const PUFFS = [[60, 62, 40], [118, 42, 56], [186, 54, 48], [238, 70, 34], [26, 76, 28]]
const FLAGS = ["#ff6b6b", "#ffffff", "#ffd166", "#4dabf7", "#06d6a0"]
const FROND = "M0 0 C45 -42 100 -38 140 24 C98 -6 46 -10 0 0Z"
const PALM_FRONDS = [
  "rotate(-8)", "rotate(-38)", "rotate(-68)", "rotate(-92)",
  "scale(-1 1) rotate(-8)", "scale(-1 1) rotate(-38)", "scale(-1 1) rotate(-68)",
  "rotate(24)", "scale(-1 1) rotate(24)",
]

/* ---------- Langit ---------- */

function Cloud({ y, s = 1, dur, delay = 0, x = 0, still = false }) {
  const body = (fill) => (
    <g fill={fill}>
      {PUFFS.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
      <rect x="26" y="70" width="236" height="36" rx="18" />
    </g>
  )
  return (
    <g
      className={still ? undefined : "cz-cloud"}
      style={still ? undefined : { animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
    >
      <g transform={`translate(${still ? x : 0} ${y}) scale(${s})`}>
        <g transform="translate(0 10)">{body("#b3d3f2")}</g>
        {body("#ffffff")}
        <rect x="30" y="86" width="228" height="20" rx="10" fill="#dbe9f8" />
        <g fill="#fff6dc" opacity=".75">
          <circle cx="126" cy="34" r="40" />
          <circle cx="196" cy="44" r="32" />
        </g>
      </g>
    </g>
  )
}

function Kite({ x, y, s = 1, color, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="cz-kite" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 -28 L18 0 L0 32 L-18 0Z" fill={color} />
        <path d="M0 -28 V32 M-18 0 H18" stroke="#fff" strokeWidth="2" opacity=".75" />
        <path d="M0 32 Q-12 52 0 70 T0 108 T0 146" stroke="#fff" strokeWidth="2" fill="none" />
        <path d="M-5 56 L5 56 L0 64Z M-5 90 L5 90 L0 98Z M-5 124 L5 124 L0 132Z" fill="#ffd166" />
      </g>
    </g>
  )
}

function Balloon({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="cz-float">
        <ellipse rx="40" ry="46" fill="#ff6b6b" />
        <ellipse rx="26" ry="46" fill="#ffd166" />
        <ellipse rx="11" ry="46" fill="#ff6b6b" />
        <ellipse cx="-16" cy="-18" rx="7" ry="14" fill="#fff" opacity=".35" />
        <path d="M-24 40 L-10 66 M24 40 L10 66 M0 46 V66" stroke="#7a5238" strokeWidth="2" />
        <rect x="-12" y="66" width="24" height="14" rx="3" fill="#c58a50" />
      </g>
    </g>
  )
}

/* ---------- Bangunan ---------- */

function Building({ x, w, h, color, accent, kind = "ruko", roof, base = 560 }) {
  const top = base - h
  const cols = Math.max(2, Math.floor((w - 16) / 26))
  const rows = Math.max(1, Math.floor((h - 62) / 34))
  const gx = (w - cols * 26) / 2 + 6
  const glass = kind === "glass"
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={glass ? "url(#cz-glass)" : color} />
      <rect x={x} y={top} width="9" height={h} fill="#12306b" opacity=".14" />
      <rect x={x + w - 10} y={top} width="10" height={h} fill="#fff" opacity=".24" />
      <rect x={x - 3} y={top - 7} width={w + 6} height="9" rx="2" fill={accent} />

      {glass
        ? Array.from({ length: Math.floor((h - 50) / 14) }, (_, i) => (
            <rect key={i} x={x} y={top + 10 + i * 14} width={w} height="3" fill="#fff" opacity=".25" />
          ))
        : Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const wx = x + gx + c * 26
              const wy = top + 16 + r * 34
              return (
                <g key={`${r}-${c}`}>
                  <rect x={wx} y={wy} width="14" height="20" rx="2" fill={(r * 3 + c * 5) % 7 === 0 ? "#fff1a8" : "#6bb2f0"} />
                  <path d={`M${wx} ${wy} h7 l-7 10z`} fill="#fff" opacity=".55" />
                  <rect x={wx - 2} y={wy + 20} width="18" height="3" fill={accent} />
                </g>
              )
            })
          )}

      <rect x={x + 6} y={base - 34} width={w - 12} height="34" fill="#3b4a78" />
      <rect x={x + 10} y={base - 30} width={w - 20} height="18" fill="#9fdcff" />
      <rect x={x + 2} y={base - 42} width={w - 4} height="12" fill={accent} />
      <rect x={x + 2} y={base - 42} width={w - 4} height="12" fill="url(#cz-stripe)" />

      {roof === "tank" && (
        <g>
          <rect x={x + w * 0.6} y={top - 30} width="22" height="22" rx="5" fill="#4a8bd8" />
          <path d={`M${x + w * 0.6 + 4} ${top - 8} V${top - 2} M${x + w * 0.6 + 18} ${top - 8} V${top - 2}`} stroke="#2a4a7a" strokeWidth="3" />
        </g>
      )}
      {roof === "plants" && (
        <g fill="#48b862">
          {[0.15, 0.35, 0.55, 0.75].map((f, i) => <circle key={i} cx={x + w * f + 6} cy={top - 12} r={8 + (i % 2) * 3} />)}
        </g>
      )}
      {roof === "antenna" && (
        <g stroke="#2a4a7a" strokeWidth="3">
          <path d={`M${x + w * 0.5} ${top - 7} V${top - 42} M${x + w * 0.5 - 10} ${top - 28} H${x + w * 0.5 + 10}`} />
        </g>
      )}
      {roof === "crown" && (
        <g fill={accent}>
          <rect x={x + w * 0.2} y={top - 22} width={w * 0.6} height="16" />
          <rect x={x + w * 0.35} y={top - 36} width={w * 0.3} height="14" />
          <rect x={x + w * 0.5 - 1.5} y={top - 56} width="3" height="20" />
        </g>
      )}
    </g>
  )
}

function Colonial({ x, base = 560 }) {
  return (
    <g>
      <rect x={x} y={base - 70} width="150" height="70" fill="#fff6e6" />
      <rect x={x} y={base - 70} width="10" height="70" fill="#12306b" opacity=".1" />
      <path d={`M${x + 40} ${base - 70} L${x + 75} ${base - 100} L${x + 110} ${base - 70}Z`} fill="#ffe6c4" />
      <rect x={x - 4} y={base - 78} width="158" height="9" rx="2" fill="#e5604d" />
      {[46, 60, 74, 88, 102].map((dx) => (
        <rect key={dx} x={x + dx} y={base - 62} width="6" height="52" fill="#fffdf5" />
      ))}
      {[10, 24, 118, 132].map((dx) => (
        <path key={dx} d={`M${x + dx} ${base - 8} V${base - 40} Q${x + dx + 5} ${base - 50} ${x + dx + 10} ${base - 40} V${base - 8}Z`} fill="#6bb2f0" />
      ))}
      <rect x={x + 68} y={base - 36} width="14" height="36" fill="#8a5a44" />
      <rect x={x + 74} y={base - 138} width="3" height="38" fill="#fffdf5" />
      <g className="cz-wave">
        <rect x={x + 77} y={base - 138} width="28" height="8" fill="#e63946" />
        <rect x={x + 77} y={base - 130} width="28" height="8" fill="#ffffff" />
      </g>
    </g>
  )
}

/* ---------- Monas ---------- */

function Monas({ x, y, scale = 0.9 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-150" y="-14" width="300" height="14" fill="#f3ead8" />
      <rect x="-150" y="-14" width="300" height="3" fill="#fff" />
      <rect x="-150" y="-14" width="80" height="14" fill="#cfc2a8" opacity=".35" />
      <rect x="-70" y="-20" width="140" height="6" fill="#fff9ec" />
      <rect x="-62" y="-26" width="124" height="6" fill="#efe5d0" />
      <rect x="-48" y="-62" width="96" height="36" fill="#faf3e2" />
      <rect x="-48" y="-62" width="34" height="36" fill="#cfc2a8" opacity=".4" />
      <path d="M-9 -26 V-42 Q0 -52 9 -42 V-26Z" fill="#8a7a68" />
      <path d="M-58 -82 H58 L42 -62 H-42Z" fill="#fdf8ec" />
      <path d="M-58 -82 H-14 V-62 H-42Z" fill="#cfc2a8" opacity=".4" />
      <rect x="-60" y="-87" width="120" height="6" rx="2" fill="#fff" />
      <path d="M-13 -86 H13 L6 -296 H-6Z" fill="#fffdf6" />
      <path d="M-13 -86 H0 V-296 H-6Z" fill="#d9ceb6" opacity=".6" />
      <path d="M-17 -296 H17 L12 -308 H-12Z" fill="#fffdf6" />
      <rect x="-13" y="-303" width="26" height="3" fill="#7a6a58" opacity=".6" />
      <rect x="-8" y="-314" width="16" height="6" fill="#fffdf6" />
      <circle className="cz-pulse" cx="0" cy="-334" r="28" fill="#ffd966" opacity=".35" />
      <g className="cz-flame">
        <path d="M0 -358 C12 -342 14 -328 0 -314 C-14 -328 -12 -342 0 -358Z" fill="#ffc531" />
        <path d="M0 -346 C6 -338 7 -331 0 -324 C-7 -331 -6 -338 0 -346Z" fill="#fff3a0" />
      </g>
    </g>
  )
}

/* ---------- Pepohonan ---------- */

function Tree({ x, y, scale = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-6 0 L-4 -76 L4 -76 L7 0Z" fill="#7a5238" />
      <g className="cz-sway" style={{ animationDelay: `${delay}s` }}>
        <g fill="#2f8f4e">
          <circle cx="0" cy="-108" r="46" /><circle cx="-40" cy="-84" r="34" />
          <circle cx="42" cy="-86" r="36" /><circle cx="6" cy="-142" r="32" />
        </g>
        <g fill="#48b862">
          <circle cx="-6" cy="-116" r="34" /><circle cx="32" cy="-100" r="26" />
          <circle cx="-34" cy="-92" r="22" /><circle cx="4" cy="-148" r="24" />
        </g>
        <g fill="#9be37e">
          <circle cx="14" cy="-128" r="22" /><circle cx="36" cy="-108" r="14" /><circle cx="10" cy="-156" r="14" />
        </g>
        <g fill="#fff" opacity=".8">
          <circle cx="24" cy="-134" r="2.5" /><circle cx="-12" cy="-150" r="2" /><circle cx="40" cy="-96" r="2" />
        </g>
      </g>
    </g>
  )
}

function Palm({ x, y, scale = 1, delay = 0, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g className="cz-sway" style={{ animationDelay: `${delay}s` }}>
        <path d="M-7 0 C-4 -90 8 -170 2 -250 L12 -250 C18 -170 8 -90 9 0Z" fill="#9a6a4c" />
        <path d="M-3 -40 H8 M-2 -90 H9 M2 -140 H12 M4 -190 H14" stroke="#6e4731" strokeWidth="3" opacity=".6" />
        <g transform="translate(7 -250)">
          <g className="cz-flutter" style={{ animationDelay: `${delay + 0.7}s` }}>
            {PALM_FRONDS.map((t, i) => (
              <path key={i} transform={t} d={FROND} fill={i % 2 ? "#3fae5a" : "#2a8f4e"} />
            ))}
            <circle cx="-5" cy="8" r="7" fill="#6b4a2e" />
            <circle cx="6" cy="9" r="7" fill="#7a5638" />
          </g>
        </g>
      </g>
    </g>
  )
}

/* ---------- Jalan & kendaraan ---------- */

function Bunting({ x1, x2, y, sag }) {
  const n = 12
  return (
    <g>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}`} stroke="#fff" strokeWidth="2" fill="none" />
      <g className="cz-flutter-flags">
        {Array.from({ length: n - 1 }, (_, i) => {
          const t = (i + 1) / n
          const fx = x1 + (x2 - x1) * t
          const fy = y + 4 * sag * t * (1 - t)
          return <path key={i} d={`M${fx - 7} ${fy} H${fx + 7} L${fx} ${fy + 16}Z`} fill={FLAGS[i % FLAGS.length]} />
        })}
      </g>
    </g>
  )
}

function Wheel({ cx, cy, r }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g className="cz-wheel">
        <circle r={r} fill="#25305a" />
        <circle r={r * 0.5} fill="#e4ecf7" />
        <path d={`M${-r * 0.5} 0 H${r * 0.5} M0 ${-r * 0.5} V${r * 0.5}`} stroke="#25305a" strokeWidth="2.5" />
      </g>
    </g>
  )
}

function Traffic({ dir, y, scale = 1, dur, delay, children }) {
  const flip = dir === "left" ? -1 : 1
  return (
    <g
      className={dir === "left" ? "cz-drive-left" : "cz-drive-right"}
      style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
    >
      <g transform={`translate(0 ${y}) scale(${flip * scale} ${scale})`}>
        <g className="cz-bob">{children}</g>
      </g>
    </g>
  )
}

function Bus({ color = "#ff6b6b" }) {
  return (
    <>
      <ellipse cx="100" cy="2" rx="104" ry="5" fill="#25305a" opacity=".25" />
      <rect x="0" y="-88" width="200" height="66" rx="12" fill={color} />
      <rect x="0" y="-50" width="200" height="12" fill="#ffd166" />
      <rect x="0" y="-26" width="200" height="8" fill="#000" opacity=".12" />
      <g fill="#bfe3ff">
        <rect x="14" y="-78" width="30" height="24" rx="4" />
        <rect x="50" y="-78" width="30" height="24" rx="4" />
        <rect x="86" y="-78" width="30" height="24" rx="4" />
        <path d="M148 -78 H184 Q192 -78 192 -70 V-54 H148Z" />
      </g>
      <path d="M14 -78 h10 l-10 12z M50 -78 h10 l-10 12z M86 -78 h10 l-10 12z" fill="#fff" opacity=".6" />
      <rect x="122" y="-78" width="20" height="50" rx="3" fill="#000" opacity=".18" />
      <rect x="194" y="-44" width="7" height="11" rx="3" fill="#fff6c8" />
      <Wheel cx="48" cy="-16" r="16" />
      <Wheel cx="156" cy="-16" r="16" />
    </>
  )
}

function Angkot() {
  return (
    <>
      <ellipse cx="65" cy="2" rx="70" ry="5" fill="#25305a" opacity=".25" />
      <path d="M0 -24 V-62 Q0 -76 14 -76 H96 Q104 -76 110 -66 L124 -44 Q130 -40 130 -32 V-24Z" fill="#2ec4b6" />
      <rect x="0" y="-44" width="128" height="9" fill="#ffd166" />
      <g fill="#bfe3ff">
        <rect x="10" y="-68" width="28" height="19" rx="3" />
        <rect x="44" y="-68" width="28" height="19" rx="3" />
        <path d="M80 -68 H96 Q100 -68 103 -63 L112 -50 H80Z" />
      </g>
      <rect x="126" y="-38" width="6" height="9" rx="3" fill="#fff6c8" />
      <Wheel cx="30" cy="-13" r="13" />
      <Wheel cx="100" cy="-13" r="13" />
    </>
  )
}

function Car({ color = "#ffd166" }) {
  return (
    <>
      <ellipse cx="62" cy="2" rx="68" ry="5" fill="#25305a" opacity=".25" />
      <path
        d="M0 -22 V-34 Q0 -40 8 -41 L32 -45 L48 -66 Q51 -70 57 -70 H84 Q90 -70 94 -65 L106 -45 L118 -43 Q124 -41 124 -34 V-22Z"
        fill={color}
      />
      <path d="M54 -62 H84 L96 -47 H46Z" fill="#bfe3ff" />
      <path d="M54 -62 H66 L58 -47 H46Z" fill="#fff" opacity=".6" />
      <rect x="119" y="-36" width="6" height="8" rx="3" fill="#fff6c8" />
      <Wheel cx="28" cy="-12" r="12" />
      <Wheel cx="96" cy="-12" r="12" />
    </>
  )
}

function Motor() {
  return (
    <>
      <ellipse cx="35" cy="2" rx="38" ry="4" fill="#25305a" opacity=".25" />
      <path d="M12 -11 L30 -28 H48 L58 -11" stroke="#ff6b6b" strokeWidth="6" fill="none" strokeLinejoin="round" />
      <rect x="22" y="-36" width="26" height="10" rx="5" fill="#25305a" />
      <path d="M50 -28 L56 -44" stroke="#25305a" strokeWidth="4" />
      <path d="M30 -34 Q34 -62 46 -60 L50 -40Z" fill="#4dabf7" />
      <circle cx="46" cy="-68" r="8" fill="#ffd166" />
      <path d="M44 -52 L56 -44" stroke="#4dabf7" strokeWidth="5" strokeLinecap="round" />
      <rect x="62" y="-34" width="6" height="7" rx="3" fill="#fff6c8" />
      <Wheel cx="12" cy="-11" r="11" />
      <Wheel cx="58" cy="-11" r="11" />
    </>
  )
}

/* ---------- Perbaikan jalan berlubang ---------- */

function Worker({ x, y, flip = false, skin = "#f2c4a0", children }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="1" rx="13" ry="3" fill="#25305a" opacity=".28" />
      <rect x="-6" y="-24" width="5.5" height="24" rx="2" fill="#2b3a67" />
      <rect x="0.5" y="-24" width="5.5" height="24" rx="2" fill="#2b3a67" />
      <rect x="-7.5" y="-4" width="7.5" height="4" rx="2" fill="#4a2f1f" />
      <rect x="0" y="-4" width="8" height="4" rx="2" fill="#4a2f1f" />
      <rect x="-9" y="-45" width="18" height="23" rx="6" fill="#ff8a1f" />
      <rect x="-9" y="-37" width="18" height="3" fill="#fff6c8" />
      <rect x="-9" y="-30" width="18" height="3" fill="#fff6c8" />
      <circle cx="0" cy="-52" r="7" fill={skin} />
      <circle cx="3.5" cy="-52" r="1.2" fill="#25305a" />
      <path d="M-8 -53 Q0 -66 8 -53Z" fill="#ffd166" />
      <rect x="-9.5" y="-54" width="19" height="3" rx="1.5" fill="#f0b429" />
      {children}
    </g>
  )
}

function Cone({ x, y, face = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-8" y="-3" width="16" height="4" rx="1.5" fill="#25305a" />
      <path d="M-6.5 -2 H6.5 L2.8 -20 H-2.8Z" fill="#ff7a1a" />
      <path d="M-4.7 -8 H4.7 L3.8 -12.5 H-3.8Z" fill="#fff" />
      {face && (
        <g fill="#25305a">
          <circle cx="-1.6" cy="-10.4" r=".8" />
          <circle cx="1.6" cy="-10.4" r=".8" />
          <path d="M-1.4 -9 Q0 -7.8 1.4 -9" stroke="#25305a" strokeWidth=".6" fill="none" />
        </g>
      )}
    </g>
  )
}

/* Titik fokus kamera zoom terakhir: sekitar x 880, y 640 */
function WorkSite() {
  const y = 686
  return (
    <g>
      {/* lubang, tambalan aspal baru, dan retakan */}
      <path d="M820 681 Q826 672 846 674 Q866 669 888 673 Q912 671 924 679 Q918 689 894 688 Q868 692 846 689 Q826 690 820 681Z" fill="#2a2d44" stroke="#8793b5" strokeWidth="2" strokeLinejoin="round" />
      <path d="M868 678 Q884 672 904 676 Q920 678 922 682 Q912 688 890 687 Q872 687 868 678Z" fill="#14162a" />
      <ellipse cx="895" cy="679" rx="11" ry="2" fill="#fff" opacity=".14" />
      <path d="M820 681 L800 676 L790 679 M924 679 L944 674 L956 676 M888 673 L894 664 L903 660" stroke="#3a4266" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* rambu pekerjaan */}
      <g transform={`translate(722 ${y})`}>
        <path d="M-11 0 L0 -28 L11 0" stroke="#25305a" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <path d="M0 -62 L21 -41 L0 -20 L-21 -41Z" fill="#ffd166" stroke="#25305a" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="0" cy="-47" r="2.8" fill="#25305a" />
        <path d="M-7 -30 L0 -39 L7 -30Z" fill="#25305a" />
        <circle className="cz-blink" cx="0" cy="-67" r="4" fill="#ff3b30" />
      </g>

      {/* gerobak aspal panas */}
      <g transform={`translate(768 ${y})`}>
        <path d="M-14 -22 L-34 -26" stroke="#7a5238" strokeWidth="3" strokeLinecap="round" />
        <path d="M-6 -10 L-10 0" stroke="#25305a" strokeWidth="3" strokeLinecap="round" />
        <path d="M-14 -22 L22 -22 L16 -10 L-8 -10Z" fill="#ffd166" />
        <path d="M-10 -22 Q0 -34 12 -28 Q20 -26 20 -22Z" fill="#1d2036" />
        <circle cx="20" cy="-8" r="8" fill="#25305a" />
        <circle cx="20" cy="-8" r="3" fill="#e4ecf7" />
        <g fill="#fff">
          {[[0, 0], [7, 0.8], [-5, 1.6]].map(([dx, d], i) => (
            <circle key={i} className="cz-steam" cx={4 + dx} cy="-34" r="3" style={{ animationDelay: `${d}s` }} />
          ))}
        </g>
      </g>

      {/* kerucut + pita pembatas */}
      <path d="M750 656 H990" stroke="#e63946" strokeWidth="2" />
      <path d="M750 656 H990" stroke="#fff" strokeWidth="2" strokeDasharray="8 8" />
      {Array.from({ length: 9 }, (_, i) => (
        <Cone key={i} x={750 + i * 30} y={667} face={i === 3} />
      ))}

      {/* pekerja 1: menyekop aspal ke lubang */}
      <Worker x={806} y={y}>
        <g transform="translate(4 -40)">
          <g className="cz-dig">
            <rect x="0" y="-3" width="12" height="6" rx="3" fill="#ff8a1f" />
            <circle cx="13" cy="0" r="3" fill="#f2c4a0" />
            <path d="M8 -2 L34 26" stroke="#8a5a44" strokeWidth="3" strokeLinecap="round" />
            <path d="M34 26 L41 21 L47 30 L39 35Z" fill="#aeb8cc" />
            <circle cx="41" cy="29" r="3" fill="#1d2036" />
          </g>
        </g>
      </Worker>

      {/* mesin pemadat (stamper) + debu */}
      <g transform={`translate(902 ${y})`}>
        <g className="cz-shake">
          <rect x="-16" y="-6" width="32" height="6" rx="2" fill="#6b7494" />
          <rect x="-10" y="-22" width="24" height="16" rx="3" fill="#ff6b6b" />
          <rect x="-6" y="-19" width="10" height="5" rx="1.5" fill="#fff" opacity=".35" />
          <path d="M12 -16 L38 -34" stroke="#25305a" strokeWidth="4" strokeLinecap="round" />
          <rect x="35" y="-39" width="12" height="5" rx="2.5" fill="#25305a" />
        </g>
        <g fill="#d9dff0">
          {[-12, 0, 12].map((dx, i) => (
            <circle key={dx} className="cz-steam" cx={dx} cy="-8" r="3" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
        </g>
      </g>

      {/* pekerja 2: mengoperasikan pemadat (menghadap kiri) */}
      <Worker x={962} y={y} flip skin="#c68a5e">
        <g transform="translate(4 -40)">
          <rect x="0" y="-3" width="18" height="6" rx="3" fill="#ff8a1f" />
          <circle cx="19" cy="0" r="3" fill="#c68a5e" />
        </g>
      </Worker>

      {/* pekerja 3: pengatur lalu lintas dengan papan STOP */}
      <Worker x={1012} y={y} skin="#e0a47c">
        <g transform="translate(4 -40)">
          <g className="cz-paddle">
            <path d="M0 0 L10 -14" stroke="#ff8a1f" strokeWidth="6" strokeLinecap="round" />
            <circle cx="10" cy="-14" r="3.2" fill="#e0a47c" />
            <rect x="9" y="-52" width="3" height="40" fill="#8a5a44" />
            <circle cx="10.5" cy="-60" r="12" fill="#e63946" stroke="#fff" strokeWidth="2" />
            <rect x="3" y="-62" width="15" height="4" rx="1" fill="#fff" />
          </g>
        </g>
      </Worker>
    </g>
  )
}

/* ---------- Data tata letak ---------- */

const FAR_TOWERS = [
  [40, 60, 150], [105, 70, 210], [180, 56, 170], [240, 80, 260], [325, 60, 190],
  [392, 74, 300], [470, 60, 200], [535, 86, 240], [630, 64, 170], [700, 70, 230],
  [775, 60, 150], [840, 50, 200],
  [1135, 70, 180], [1210, 60, 250], [1275, 80, 200], [1360, 64, 280],
  [1430, 70, 170], [1505, 60, 220], [1570, 60, 150],
]

const FLOWERS = [
  [60, 748, "#ff6b9d"], [140, 790, "#ffd166"], [210, 752, "#fff"], [330, 770, "#ff6b9d"],
  [450, 744, "#ffd166"], [590, 776, "#fff"], [720, 750, "#ff6b9d"], [860, 782, "#ffd166"],
  [1000, 748, "#fff"], [1120, 774, "#ff6b9d"], [1240, 746, "#ffd166"], [1380, 780, "#fff"],
  [1500, 752, "#ff6b9d"],
]

const SPARKLES = [
  [930, 330, 0], [1090, 300, 0.8], [1010, 420, 1.6], [1150, 410, 0.4],
  [880, 470, 2.1], [1230, 470, 1.2], [780, 520, 2.8], [1330, 540, 0.2],
]

function CityIllustration() {
  return (
    <svg
      className="city-illustration"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Ilustrasi kota Indonesia di siang hari dengan Monas dan pekerja yang memperbaiki jalan berlubang"
    >
      <defs>
        <linearGradient id="cz-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f6fe0" />
          <stop offset=".35" stopColor="#4aa3f2" />
          <stop offset=".62" stopColor="#8fd0fb" />
          <stop offset=".8" stopColor="#cdeefd" />
          <stop offset="1" stopColor="#fff1cf" />
        </linearGradient>
        <radialGradient id="cz-warm" cx="1210" cy="300" r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2b8" stopOpacity=".7" />
          <stop offset=".5" stopColor="#ffe08a" stopOpacity=".2" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cz-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f7fdc" />
          <stop offset="1" stopColor="#7fc0ff" />
        </linearGradient>
        <linearGradient id="cz-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff6dc" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="cz-ray" x1="1210" y1="300" x2="520" y2="700" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6c8" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cz-vig" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0e2d78" stopOpacity=".55" />
          <stop offset=".5" stopColor="#0e2d78" stopOpacity=".26" />
          <stop offset="1" stopColor="#0e2d78" stopOpacity="0" />
        </linearGradient>
        <pattern id="cz-stripe" width="16" height="12" patternUnits="userSpaceOnUse">
          <rect width="8" height="12" fill="#fff" opacity=".55" />
        </pattern>
        <pattern id="cz-glassgrid" width="18" height="24" patternUnits="userSpaceOnUse">
          <rect x="2" y="3" width="12" height="16" fill="#e6f5ff" opacity=".6" />
        </pattern>
      </defs>

      <style>{`
        .cz-drive-right { animation: cz-right linear infinite; }
        .cz-drive-left  { animation: cz-left linear infinite; }
        .cz-cloud       { animation: cz-drift linear infinite; }
        .cz-bird        { animation: cz-drift linear infinite; }
        .cz-bob         { animation: cz-bob .55s ease-in-out infinite; }
        .cz-wheel       { transform-box: fill-box; transform-origin: center; animation: cz-spin .5s linear infinite; }
        .cz-sway        { transform-box: fill-box; transform-origin: 50% 100%; animation: cz-sway 5.5s ease-in-out infinite; }
        .cz-flutter     { transform-box: fill-box; transform-origin: 50% 60%; animation: cz-flutter 3.2s ease-in-out infinite; }
        .cz-flutter-flags { transform-box: fill-box; transform-origin: 50% 0; animation: cz-flutter 2.4s ease-in-out infinite; }
        .cz-flap        { transform-box: fill-box; transform-origin: center; animation: cz-flap .7s ease-in-out infinite; }
        .cz-float       { animation: cz-float 7s ease-in-out infinite alternate; }
        .cz-kite        { transform-box: fill-box; transform-origin: 50% 0; animation: cz-kite 3.6s ease-in-out infinite; }
        .cz-wave        { transform-box: fill-box; transform-origin: 0 50%; animation: cz-wave 1.6s ease-in-out infinite; }
        .cz-flame       { transform-box: fill-box; transform-origin: 50% 100%; animation: cz-flame 1.1s ease-in-out infinite; }
        .cz-pulse       { animation: cz-pulse 3s ease-in-out infinite; }
        .cz-twinkle     { animation: cz-twinkle 3.2s ease-in-out infinite; }
        .cz-dig         { transform-box: view-box; transform-origin: 0 0; animation: cz-dig 1.3s ease-in-out infinite; }
        .cz-paddle      { transform-box: view-box; transform-origin: 0 0; animation: cz-paddle 1.8s ease-in-out infinite; }
        .cz-shake       { animation: cz-shake .09s linear infinite; }
        .cz-steam       { transform-box: fill-box; transform-origin: center; animation: cz-steam 2.4s ease-out infinite; }
        .cz-blink       { animation: cz-blink .9s linear infinite; }
        @keyframes cz-dig    { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(16deg); } }
        @keyframes cz-paddle { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
        @keyframes cz-shake  { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.3px); } }
        @keyframes cz-steam  { 0% { transform: translateY(0) scale(.6); opacity: 0; } 30% { opacity: .65; } 100% { transform: translateY(-26px) scale(1.4); opacity: 0; } }
        @keyframes cz-blink  { 0%, 49% { opacity: 1; } 50%, 100% { opacity: .15; } }
        @keyframes cz-right   { from { transform: translateX(-450px); } to { transform: translateX(1850px); } }
        @keyframes cz-left    { from { transform: translateX(1900px); } to { transform: translateX(-250px); } }
        @keyframes cz-drift   { from { transform: translateX(-700px); } to { transform: translateX(1900px); } }
        @keyframes cz-bob     { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.5px); } }
        @keyframes cz-spin    { to { transform: rotate(360deg); } }
        @keyframes cz-sway    { 0%, 100% { transform: rotate(-1.6deg); } 50% { transform: rotate(1.6deg); } }
        @keyframes cz-flutter { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
        @keyframes cz-flap    { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.35); } }
        @keyframes cz-float   { from { transform: translate(0, 0); } to { transform: translate(22px, -12px); } }
        @keyframes cz-kite    { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
        @keyframes cz-wave    { 0%, 100% { transform: skewY(-5deg) scaleX(1); } 50% { transform: skewY(5deg) scaleX(.9); } }
        @keyframes cz-flame   { 0%, 100% { transform: scale(1, 1); } 50% { transform: scale(.92, 1.08); } }
        @keyframes cz-pulse   { 0%, 100% { opacity: .22; } 50% { opacity: .5; } }
        @keyframes cz-twinkle { 0%, 100% { opacity: .05; } 50% { opacity: .95; } }
        @media (prefers-reduced-motion: reduce) {
          .cz-drive-right, .cz-drive-left, .cz-cloud, .cz-bird, .cz-bob, .cz-wheel, .cz-sway,
          .cz-flutter, .cz-flutter-flags, .cz-flap, .cz-float, .cz-kite, .cz-wave, .cz-flame,
          .cz-pulse, .cz-twinkle, .cz-dig, .cz-paddle, .cz-shake, .cz-steam, .cz-blink { animation: none; }
          .cz-steam { opacity: 0; }
          .cz-drive-right { transform: translateX(300px); }
          .cz-drive-left  { transform: translateX(1100px); }
          .cz-cloud       { transform: translateX(200px); }
          .cz-bird        { transform: translateX(700px); }
        }
      `}</style>

      {/* LANGIT + SINAR HANGAT */}
      <rect width="1600" height="900" fill="url(#cz-sky)" />
      <rect width="1600" height="900" fill="url(#cz-warm)" />
      <circle cx="1210" cy="300" r="130" fill="#fff2b8" opacity=".2" />
      <circle cx="1210" cy="300" r="84" fill="#fff2b8" opacity=".35" />
      <circle cx="1210" cy="300" r="46" fill="#fffbe0" />

      {/* AWAN BESAR: dua lapis diam di cakrawala, tiga lapis melayang */}
      <Cloud still x={90} y={440} s={1.5} />
      <Cloud still x={640} y={470} s={1.2} />
      <Cloud still x={1180} y={445} s={1.6} />
      <Cloud y={250} s={1.5} dur={170} delay={-70} />
      <Cloud y={340} s={2} dur={210} delay={-150} />
      <Cloud y={410} s={1.1} dur={140} delay={-20} />

      {/* BURUNG */}
      {[[0, 0], [38, 18], [76, -6]].map(([dx, dy], i) => (
        <g key={i} className="cz-bird" style={{ animationDuration: "55s", animationDelay: `${-22 + i * 0.6}s` }}>
          <g transform={`translate(${dx} ${290 + dy})`}>
            <path
              className="cz-flap"
              style={{ animationDelay: `${i * 0.2}s` }}
              d="M0 0 Q7 -8 14 0 Q21 -8 28 0"
              stroke="#274a7a"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
      ))}

      {/* LAYANG-LAYANG + BALON UDARA */}
      <Kite x={880} y={330} s={0.9} color="#ff6b6b" />
      <Kite x={1290} y={380} s={0.8} color="#ffd166" delay={-1.5} />
      <Balloon x={790} y={340} s={0.7} />

      {/* GEDUNG JAUH (berkabut) */}
      <g>
        {FAR_TOWERS.map(([x, w, h], i) => {
          const fill = i < 12 ? ["#6f9ee0", "#7aa8e6", "#648fd6"][i % 3] : ["#8fb6e6", "#9cc2ec", "#84a9de"][i % 3]
          return (
            <g key={i}>
              <rect x={x} y={540 - h} width={w} height={h} fill={fill} />
              <rect x={x} y={540 - h} width={w} height={h} fill="url(#cz-glassgrid)" opacity=".45" />
              <rect x={x + w - 8} y={540 - h} width="8" height={h} fill="#fff" opacity=".25" />
              {i % 4 === 2 && <rect x={x + w / 2 - 1.5} y={540 - h - 30} width="3" height="30" fill={fill} />}
            </g>
          )
        })}
      </g>
      <rect x="0" y="380" width="1600" height="180" fill="url(#cz-haze)" />

      {/* GEDUNG DEKAT */}
      <Building x={20} w={120} h={150} color="#ff9fb5" accent="#e0506f" roof="tank" />
      <Building x={148} w={116} h={200} color="#ffd36b" accent="#e8963a" kind="apt" roof="antenna" />
      <Colonial x={272} />
      <Building x={430} w={120} h={190} kind="glass" accent="#2f5fb0" roof="crown" />
      <Building x={558} w={112} h={135} color="#8fe0c0" accent="#2fa98a" roof="plants" />
      <Building x={678} w={130} h={112} color="#ffb27a" accent="#e86a3a" roof="tank" />
      <Building x={816} w={70} h={150} color="#c3b1ff" accent="#7a63e0" roof="antenna" />
      <Building x={1160} w={110} h={165} color="#fff0d0" accent="#ff8a5c" roof="plants" />
      <Building x={1278} w={118} h={215} kind="glass" accent="#2f5fb0" roof="crown" />
      <Building x={1404} w={104} h={125} color="#ffb27a" accent="#e86a3a" roof="tank" />
      <Building x={1516} w={90} h={150} color="#9bd1ff" accent="#3b83d6" roof="antenna" />

      {/* TAMAN MONAS */}
      <rect x="880" y="536" width="300" height="26" fill="#6fcf6a" />
      <rect x="880" y="536" width="300" height="6" fill="#9be37e" />
      <Tree x={890} y={560} scale={1.05} delay={0.3} />
      <Tree x={1170} y={560} scale={1.1} delay={1.2} />
      <Monas x={1030} y={558} scale={0.9} />
      <Tree x={940} y={562} scale={0.6} delay={2} />
      <Tree x={1125} y={562} scale={0.62} delay={0.8} />

      {/* UMBUL-UMBUL */}
      <g fill="#7a5238">
        {[300, 740, 1190, 1500].map((x) => <rect key={x} x={x - 3} y="488" width="6" height="104" />)}
      </g>
      <Bunting x1={300} x2={740} y={494} sag={26} />
      <Bunting x1={1190} x2={1500} y={494} sag={22} />

      {/* TROTOAR + JALAN */}
      <rect x="0" y="560" width="1600" height="32" fill="#f2e3cf" />
      <rect x="0" y="560" width="1600" height="4" fill="#fff" />
      <rect x="0" y="588" width="1600" height="4" fill="#c9b79c" />
      <Tree x={275} y={582} scale={0.5} delay={0.6} />
      <Tree x={690} y={582} scale={0.5} delay={1.7} />
      <Tree x={1425} y={582} scale={0.5} delay={0.9} />
      <Palm x={850} y={584} scale={0.42} delay={1.1} />
      <rect x="0" y="592" width="1600" height="98" fill="#5b6685" />
      <rect x="0" y="592" width="1600" height="3" fill="#8793b5" />
      <path d="M0 633 H1600" stroke="#fff" strokeWidth="4" strokeDasharray="44 34" opacity=".85" />
      <path d="M0 661 H1600" stroke="#fff" strokeWidth="3" opacity=".5" />

      {/* LALU LINTAS: dua lajur atas; lajur paling bawah ditutup untuk perbaikan */}
      <Traffic dir="right" y={619} scale={0.55} dur={30} delay={-3}><Bus /></Traffic>
      <Traffic dir="right" y={619} scale={0.55} dur={30} delay={-17}><Car color="#4dabf7" /></Traffic>
      <Traffic dir="right" y={623} scale={0.55} dur={17} delay={-8}><Motor /></Traffic>

      <Traffic dir="left" y={649} scale={0.66} dur={22} delay={-4}><Angkot /></Traffic>
      <Traffic dir="left" y={649} scale={0.66} dur={22} delay={-13}><Car /></Traffic>
      <Traffic dir="left" y={649} scale={0.66} dur={22} delay={-19}><Bus color="#4dabf7" /></Traffic>
      <Traffic dir="left" y={654} scale={0.66} dur={13} delay={-2}><Motor /></Traffic>

      {/* PEKERJA MEMPERBAIKI JALAN BERLUBANG (fokus zoom terakhir) */}
      <WorkSite />

      {/* RUMPUT DEPAN */}
      <path d="M0 690 H1600 V900 H0Z" fill="#5fc26a" />
      <path d="M0 690 H1600 V706 Q800 718 0 706Z" fill="#8be07e" />
      <path d="M0 790 Q400 770 800 790 T1600 780 V900 H0Z" fill="#3fa35a" />
      {FLOWERS.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5" fill={c} />
          <circle cx={x} cy={y} r="1.8" fill="#ff9f1c" />
        </g>
      ))}
      <Palm x={110} y={800} scale={1.05} delay={0} />
      <Palm x={1260} y={800} scale={1} delay={1.1} flip />

      {/* SINAR MATAHARI MENEMBUS KOTA */}
      <g>
        {[300, 440, 600, 770].map((a, i) => (
          <path
            key={a}
            className="cz-pulse"
            style={{ animationDelay: `${i * 0.7}s`, animationDuration: "5s" }}
            d={`M1190 285 L${a} 700 L${a + 80} 700 L1235 315Z`}
            fill="url(#cz-ray)"
          />
        ))}
        {[[1120, 345, 10], [1040, 390, 16], [950, 440, 8], [860, 490, 12]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#ffd1e8" : "#fff6c8"} opacity=".3" />
        ))}
      </g>

      {/* VIGNETTE KIRI: menjaga teks hero tetap terbaca (hapus bila tidak perlu) */}
      <rect width="900" height="900" fill="url(#cz-vig)" />

      {/* KILAU */}
      {SPARKLES.map(([x, y, d], i) => (
        <g key={i} className="cz-twinkle" style={{ animationDelay: `${d}s` }}>
          <path d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2}Z`} fill="#fff" />
        </g>
      ))}
    </svg>
  )
}

export default CityIllustration