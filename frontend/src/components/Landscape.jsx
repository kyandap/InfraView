/* Fixed continuous world behind every section: sky, distant skyline,
   midground construction, and the road the mascot walks on. */
const back = 'M0,300 L60,300 L60,210 L110,210 L110,260 L170,260 L170,160 L230,160 L230,240 L300,240 L300,180 L360,180 L360,280 L430,280 L430,200 L490,200 L490,250 L560,250 L560,150 L620,150 L620,230 L690,230 L690,190 L750,190 L750,270 L820,270 L820,170 L880,170 L880,240 L950,240 L950,200 L1010,200 L1010,260 L1080,260 L1080,180 L1140,180 L1140,300 L1440,300 L1440,420 L0,420 Z';
const mid = 'M0,420 L90,420 L90,330 L150,330 L205,365 L205,420 L300,420 L300,310 L380,310 L380,420 L470,420 L470,345 L540,345 L540,420 L640,420 L640,325 L720,325 L720,420 L810,420 L810,355 L890,355 L890,420 L980,420 L980,320 L1060,320 L1060,420 L1160,420 L1160,350 L1240,350 L1240,420 L1340,420 L1340,330 L1440,330 L1440,420 Z';
export default function Landscape() {
  return (
    <div className="landscape" aria-hidden="true">
      <div className="sky-glow glow-a" /><div className="sky-glow glow-b" />
      <div className="stars" />
      <div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
      <svg className="skyline skyline-back plx-slow" viewBox="0 0 1440 420" preserveAspectRatio="none"><path d={back} fill="#1b2f6e" opacity=".75" /></svg>
      <svg className="skyline skyline-mid plx-mid" viewBox="0 0 1440 420" preserveAspectRatio="none">
        <path d={mid} fill="#0e1e4f" />
        <g fill="#ffd9a0">{[330, 350, 680, 700, 1010, 1030, 1370].map((x, i) => <rect key={i} x={x} y={i % 2 ? 345 : 360} width="10" height="12" rx="2" />)}</g>
        <g stroke="#0e1e4f" strokeWidth="7" fill="none"><path d="M1080 320 V190 M1080 205 H1180 M1080 235 H1150" /><path d="M240 365 V275 M240 290 H320" /></g>
        <rect x="1170" y="205" width="5" height="34" fill="#ffc832" />
      </svg>
      <div className="ground">
        <div className="road">
          <div className="road-line" /><div className="road-dashes" />
          <span className="lamp l1" /><span className="lamp l2" /><span className="lamp l3" />
          <span className="cone cn1" /><span className="cone cn2" /><span className="cone cn3" />
        </div>
      </div>
    </div>
  );
}
