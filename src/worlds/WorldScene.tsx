import type { WorldId } from '../lib/rewards'
import { worldById } from './worlds'

export function WorldScene({ world, calm }: { world: WorldId; calm?: boolean }) {
  const theme = worldById(world)
  if (calm) return <div className="absolute inset-0 bg-[#f6f1e8]" />
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${theme.sky[0]}, ${theme.sky[1]})` }} />
      {world === 'whisperwood' && <Whisperwood />}
      {world === 'volcano' && <Volcano />}
      {world === 'coral' && <Coral />}
      {world === 'starlight' && <Starlight />}
      {world === 'arcade' && <Arcade />}
    </div>
  )
}

function Whisperwood() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ww-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6c8" />
          <stop offset="45%" stopColor="#ffe08a" />
          <stop offset="100%" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ww-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2748" />
          <stop offset="55%" stopColor="#6a4a62" />
          <stop offset="100%" stopColor="#f0b36a" />
        </linearGradient>
        <linearGradient id="ww-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f6a4a" />
          <stop offset="100%" stopColor="#1b4332" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#ww-sky)" />
      <circle cx="1188" cy="128" r="118" fill="url(#ww-sun)" />
      <circle cx="1188" cy="128" r="52" fill="#fff3c4" />
      <ellipse cx="260" cy="150" rx="90" ry="28" fill="#ffffff22" />
      <ellipse cx="330" cy="142" rx="54" ry="20" fill="#ffffff18" />
      <ellipse cx="860" cy="110" rx="110" ry="26" fill="#ffffff16" />
      <path d="M0 430 C 180 360, 340 470, 520 400 S 860 330, 1100 410 S 1320 470, 1440 400 L 1440 900 L 0 900 Z" fill="#24553c" />
      <path d="M0 520 C 220 470, 400 560, 640 500 S 1040 450, 1440 530 L 1440 900 L 0 900 Z" fill="url(#ww-hill)" />
      <Pine x={36} y={430} s={1.15} />
      <Pine x={118} y={455} s={0.9} />
      <Pine x={1288} y={448} s={1.05} />
      <Pine x={1370} y={470} s={0.82} />
      <g transform="translate(1210 248)">
        <rect x="18" y="78" width="22" height="150" rx="6" fill="#6b4226" />
        <ellipse cx="30" cy="70" rx="78" ry="62" fill="#1f6a3c" />
        <ellipse cx="8" cy="48" rx="48" ry="40" fill="#2d8a4e" />
        <ellipse cx="58" cy="52" rx="44" ry="36" fill="#247844" />
        <rect x="-8" y="92" width="92" height="58" rx="8" fill="#c9843a" />
        <polygon points="-16,92 38,52 92,92" fill="#8a4b24" />
        <rect x="28" y="112" width="22" height="38" rx="4" fill="#5a3018" />
        <rect x="6" y="104" width="16" height="14" rx="2" fill="#ffe08a" className="firefly" />
        <rect x="54" y="104" width="16" height="14" rx="2" fill="#ffe08a" />
        <rect x="70" y="128" width="46" height="8" rx="3" fill="#a56a38" />
        <circle cx="86" cy="118" r="7" fill="#ffd36a" className="firefly" />
        <path d="M78 150 v28" stroke="#d9b07a" strokeWidth="4" />
      </g>
      <path d="M0 640 C 240 590, 420 690, 700 630 S 1120 580, 1440 650 L 1440 900 L 0 900 Z" fill="#1a4332" />
      <path d="M0 760 C 260 710, 520 800, 820 740 S 1180 700, 1440 770 L 1440 900 L 0 900 Z" fill="#123226" />
      <path d="M180 820 C 340 760, 470 860, 640 800 S 900 760, 1080 830" stroke="#7ec8e3" strokeWidth="28" fill="none" strokeLinecap="round" />
      <path d="M180 820 C 340 760, 470 860, 640 800 S 900 760, 1080 830" stroke="#c8f0ff" strokeWidth="8" fill="none" opacity=".55" />
      <g transform="translate(430 792)">
        <rect x="0" y="18" width="168" height="16" rx="6" fill="#c9a36a" />
        <rect x="8" y="8" width="10" height="28" rx="3" fill="#8a5a32" />
        <rect x="150" y="8" width="10" height="28" rx="3" fill="#8a5a32" />
        <path d="M8 10 Q 84 -8 160 10" stroke="#e8d2a4" strokeWidth="4" fill="none" />
      </g>
      <Mushroom x={90} y={700} c="#ff6b6b" />
      <Mushroom x={160} y={730} c="#f5c542" />
      <Mushroom x={1240} y={710} c="#ff8ad4" />
      <g fill="#0d281c">
        <ellipse cx="40" cy="860" rx="90" ry="50" />
        <ellipse cx="1400" cy="850" rx="100" ry="56" />
        <path d="M0 820 C 80 760, 140 860, 220 820 L 220 900 L 0 900 Z" />
        <path d="M1220 830 C 1300 770, 1380 860, 1440 820 L 1440 900 L 1220 900 Z" />
      </g>
      {[210, 340, 520, 760, 980, 1100].map((x, i) => (
        <circle key={x} cx={x} cy={280 + (i % 3) * 46} r="4.5" fill="#f7ffb0" className="firefly" />
      ))}
    </svg>
  )
}

function Volcano() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="vv-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1040" />
          <stop offset="50%" stopColor="#a33a4a" />
          <stop offset="100%" stopColor="#ff9a3d" />
        </linearGradient>
        <radialGradient id="vv-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe7a3" />
          <stop offset="100%" stopColor="#ff9a3d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#vv-sky)" />
      <circle cx="240" cy="150" r="120" fill="url(#vv-sun)" />
      <circle cx="240" cy="150" r="48" fill="#ffe7a3" />
      <ellipse cx="700" cy="120" rx="120" ry="24" fill="#ffffff18" />
      <path d="M0 470 L 180 300 L 340 470 Z" fill="#5a2838" />
      <path d="M260 490 L 470 250 L 680 490 Z" fill="#6a3040" />
      <path d="M1088 292 L 1248 78 L 1408 292 Z" fill="#7a3048" />
      <path d="M1168 292 L 1248 168 L 1336 292 Z" fill="#8a3a52" />
      <path d="M1204 118 L 1248 78 L 1292 118 L 1274 132 L 1248 102 L 1222 132 Z" fill="#ff6a2a" />
      <ellipse cx="1248" cy="82" rx="26" ry="11" fill="#ffb347" className="firefly" />
      <path d="M1236 118 C 1252 168, 1234 220, 1262 286" stroke="#ff4d1a" strokeWidth="12" fill="none" />
      <path d="M1244 118 C 1254 170, 1240 214, 1258 280" stroke="#ffd36a" strokeWidth="4" fill="none" />
      <g className="floaty" opacity=".75">
        <ellipse cx="1260" cy="48" rx="34" ry="14" fill="#f4d7a8" />
        <ellipse cx="1294" cy="34" rx="22" ry="11" fill="#f4d7a8" />
      </g>
      <path d="M0 560 C 240 500, 480 600, 760 540 S 1180 500, 1440 570 L 1440 900 L 0 900 Z" fill="#3d6b32" />
      <Fern x={70} y={620} />
      <Fern x={150} y={650} />
      <Fern x={1280} y={630} />
      <path d="M0 700 C 280 650, 560 760, 880 700 S 1220 650, 1440 720 L 1440 900 L 0 900 Z" fill="#2c5226" />
      <ellipse cx="320" cy="760" rx="34" ry="14" fill="#d9c39a" />
      <ellipse cx="390" cy="778" rx="28" ry="12" fill="#cbb48a" />
      <ellipse cx="460" cy="756" rx="30" ry="12" fill="#e6d3a8" />
      <path d="M0 820 C 90 760, 160 860, 250 820 L 250 900 L 0 900 Z" fill="#1f3d1c" />
      <path d="M1200 830 C 1300 770, 1380 860, 1440 820 L 1440 900 L 1200 900 Z" fill="#1f3d1c" />
      <path d="M420 230 q 70 -36 150 0" stroke="#f4d7a8" strokeWidth="7" fill="none" className="floaty" />
      <path d="M500 236 l 18 10 l -8 -22" fill="#f4d7a8" className="floaty" />
    </svg>
  )
}

function Coral() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ck-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a4d78" />
          <stop offset="55%" stopColor="#1aa0b0" />
          <stop offset="100%" stopColor="#4fd2c8" />
        </linearGradient>
        <linearGradient id="ck-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6c8" stopOpacity=".45" />
          <stop offset="100%" stopColor="#fff6c8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#ck-sky)" />
      <circle cx="210" cy="110" r="70" fill="#fff6c8" opacity=".7" />
      <polygon points="180,0 250,0 420,520 300,520" fill="url(#ck-beam)" />
      <polygon points="260,0 310,0 520,560 430,560" fill="url(#ck-beam)" />
      <path d="M0 430 C 220 390, 420 470, 700 420 S 1120 380, 1440 450 L 1440 900 L 0 900 Z" fill="#0d7a86" />
      <path d="M80 620 Q 160 500 240 620" stroke="#ff7a8a" strokeWidth="22" fill="none" />
      <path d="M120 640 Q 200 530 280 640" stroke="#ffb347" strokeWidth="16" fill="none" />
      <path d="M1288 760 Q 1348 660 1408 760" stroke="#ff8ad4" strokeWidth="16" fill="none" />
      <g transform="translate(1128 214) scale(0.92)">
        <path d="M0 90 h210 l-24 46 h-164z" fill="#5a3024" />
        <path d="M20 90 h170 l-10 -28 h-150z" fill="#6b3a2a" />
        <rect x="92" y="8" width="16" height="82" fill="#d9c39a" />
        <path d="M108 14 l70 28 h-70z" fill="#f2efe6" />
        <circle cx="48" cy="108" r="8" fill="#2a1810" />
        <circle cx="150" cy="108" r="8" fill="#2a1810" />
        <circle cx="70" cy="78" r="5" fill="#ffe9a0" />
        <circle cx="150" cy="78" r="5" fill="#ffe9a0" />
      </g>
      <path d="M0 640 C 260 590, 500 700, 800 640 S 1180 590, 1440 660 L 1440 900 L 0 900 Z" fill="#085864" />
      <Kelp x={48} />
      <Kelp x={92} />
      <Kelp x={1360} />
      <Kelp x={1404} />
      <ellipse cx="360" cy="760" rx="40" ry="18" fill="#f4d7e8" />
      <ellipse cx="360" cy="752" rx="16" ry="10" fill="#fff" />
      <path d="M0 820 C 80 770, 150 860, 240 820 L 240 900 L 0 900 Z" fill="#064850" />
      <path d="M1200 830 C 1300 780, 1380 860, 1440 820 L 1440 900 L 1200 900 Z" fill="#064850" />
      {[140, 300, 520, 760, 980, 1180].map((x, i) => (
        <circle key={x} cx={x} cy={220 + (i % 4) * 40} r={6 + (i % 3)} fill="#d9fbff" opacity=".75" className="floaty" />
      ))}
    </svg>
  )
}

function Starlight() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b0720" />
          <stop offset="60%" stopColor="#2a1658" />
          <stop offset="100%" stopColor="#4b2a86" />
        </linearGradient>
        <radialGradient id="sc-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8e0" />
          <stop offset="100%" stopColor="#fff8e0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#sc-sky)" />
      <circle cx="180" cy="120" r="90" fill="url(#sc-moon)" />
      <circle cx="180" cy="120" r="36" fill="#fff4cc" />
      {Array.from({ length: 48 }).map((_, i) => (
        <circle key={i} cx={(i * 97) % 1440} cy={(i * 53) % 380} r={i % 5 === 0 ? 2.4 : 1.4} fill="#fff" className="firefly" />
      ))}
      <path d="M980 90 L 1080 108" stroke="#fff" strokeWidth="3" />
      <path d="M24 318 C 110 248, 190 248, 276 318" stroke="#ff9ad6" strokeWidth="12" fill="none" />
      <path d="M24 328 C 110 258, 190 258, 276 328" stroke="#ffe98a" strokeWidth="8" fill="none" />
      <path d="M24 338 C 110 268, 190 268, 276 338" stroke="#7ee0d6" strokeWidth="6" fill="none" />
      <ellipse cx="860" cy="250" rx="240" ry="54" fill="#ffffff18" />
      <ellipse cx="980" cy="230" rx="160" ry="40" fill="#ffffff14" />
      <ellipse cx="1168" cy="292" rx="150" ry="28" fill="#ffffff22" />
      <g transform="translate(1048 78)">
        <rect x="48" y="108" width="132" height="92" fill="#d9c8ff" />
        <polygon points="36,108 114,28 192,108" fill="#f4ecff" />
        <rect x="8" y="78" width="40" height="122" fill="#cbb6f5" />
        <polygon points="0,78 28,18 56,78" fill="#f7f0ff" />
        <rect x="180" y="78" width="40" height="122" fill="#cbb6f5" />
        <polygon points="172,78 200,18 228,78" fill="#f7f0ff" />
        <rect x="96" y="58" width="36" height="142" fill="#e7dcff" />
        <polygon points="88,58 114,8 140,58" fill="#fff6ff" />
        <rect x="104" y="148" width="28" height="52" fill="#6b4bb0" />
        <rect x="64" y="124" width="16" height="16" fill="#ffe98a" className="firefly" />
        <rect x="148" y="124" width="16" height="16" fill="#ffe98a" />
        <rect x="106" y="78" width="16" height="16" fill="#ffe98a" className="firefly" />
        <circle cx="114" cy="8" r="6" fill="#ffe98a" />
        <circle cx="28" cy="18" r="5" fill="#ff9ad6" />
        <circle cx="200" cy="18" r="5" fill="#7ee0d6" />
      </g>
      <path d="M0 680 C 280 630, 620 740, 980 680 S 1280 640, 1440 700 L 1440 900 L 0 900 Z" fill="#24164a" />
      <g fill="#3a2468">
        <rect x="70" y="700" width="28" height="70" rx="6" />
        <rect x="120" y="720" width="22" height="50" rx="6" />
        <rect x="1300" y="710" width="26" height="64" rx="6" />
      </g>
      <path d="M0 820 C 90 770, 160 860, 250 820 L 250 900 L 0 900 Z" fill="#1a1036" />
      <path d="M1200 830 C 1300 780, 1380 860, 1440 820 L 1440 900 L 1200 900 Z" fill="#1a1036" />
    </svg>
  )
}

function Arcade() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ar-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#140428" />
          <stop offset="55%" stopColor="#6a1868" />
          <stop offset="100%" stopColor="#ff4fa3" />
        </linearGradient>
        <radialGradient id="ar-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe08a" />
          <stop offset="70%" stopColor="#ff7a3d" />
          <stop offset="100%" stopColor="#ff4fa3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#ar-sky)" />
      <circle cx="1188" cy="148" r="128" fill="url(#ar-sun)" />
      <circle cx="1188" cy="148" r="64" fill="#ffb347" />
      <rect x="1124" y="148" width="128" height="7" fill="#ff4fa3" opacity=".7" />
      <rect x="1134" y="164" width="108" height="5" fill="#ff4fa3" opacity=".55" />
      <g stroke="#5cf2ff66" strokeWidth="2">
        {Array.from({ length: 18 }).map((_, i) => <line key={'v' + i} x1={i * 84} y1="520" x2={720 + (i - 9) * 240} y2="900" />)}
        {Array.from({ length: 9 }).map((_, i) => <line key={'h' + i} x1="0" y1={540 + i * 40} x2="1440" y2={540 + i * 40} />)}
      </g>
      <Cabinet x={28} y={700} />
      <Cabinet x={122} y={730} />
      <Cabinet x={1230} y={720} />
      <Cabinet x={1324} y={690} />
      <path d="M0 820 C 90 770, 160 860, 250 820 L 250 900 L 0 900 Z" fill="#12031f" />
      <path d="M1200 830 C 1300 780, 1380 860, 1440 820 L 1440 900 L 1200 900 Z" fill="#12031f" />
      {[160, 400, 980, 1200, 300, 1100].map((x) => <circle key={x} cx={x} cy={180 + (x % 40)} r="3" fill="#ffe566" className="firefly" />)}
    </svg>
  )
}

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="28" y="150" width="16" height="50" fill="#5a341c" />
      <polygon points="36,0 0,90 72,90" fill="#0f3d28" />
      <polygon points="36,40 4,130 68,130" fill="#165536" />
      <polygon points="36,80 8,168 64,168" fill="#1d6a42" />
    </g>
  )
}

function Mushroom({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="10" y="16" width="10" height="22" rx="3" fill="#f4e6c8" />
      <ellipse cx="15" cy="16" rx="18" ry="12" fill={c} />
      <circle cx="8" cy="14" r="2.5" fill="#fff8" />
      <circle cx="20" cy="18" r="2" fill="#fff8" />
    </g>
  )
}

function Fern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#2f8a3a">
      <path d="M20 80 C 10 40, 0 20, 18 0 C 28 24, 30 50, 20 80" />
      <path d="M20 80 C 30 40, 48 24, 40 0 C 28 22, 24 50, 20 80" />
      <path d="M20 80 C 4 50, -8 40, 0 18 C 16 36, 18 58, 20 80" />
    </g>
  )
}

function Kelp({ x }: { x: number }) {
  return (
    <g className="floaty">
      <path d={`M${x} 860 C ${x + 18} 700, ${x - 16} 600, ${x + 10} 500`} stroke="#2fbf8a" strokeWidth="14" fill="none" />
      <path d={`M${x + 28} 870 C ${x + 40} 720, ${x + 8} 620, ${x + 34} 530`} stroke="#3ad19a" strokeWidth="12" fill="none" />
    </g>
  )
}

function Cabinet({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="86" height="150" rx="8" fill="#2a1048" stroke="#ff4fa3" strokeWidth="4" />
      <rect x="14" y="16" width="58" height="42" rx="4" fill="#5cf2ff" />
      <circle cx="28" cy="86" r="7" fill="#ffe566" />
      <circle cx="50" cy="86" r="7" fill="#ff4fa3" />
      <rect x="22" y="108" width="42" height="10" rx="3" fill="#5cf2ff" />
    </g>
  )
}
