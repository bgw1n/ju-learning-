import type { WorldId } from '../lib/rewards'
import { worldById } from './worlds'

export function WorldScene({ world, calm }: { world: WorldId; calm?: boolean }) {
  const theme = worldById(world)
  if (calm) return <div className="absolute inset-0 bg-[#f6f1e8]" />
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: `linear-gradient(${theme.sky[0]}, ${theme.sky[1]})` }} />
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
      <circle cx="1180" cy="140" r="70" fill="#ffe7a3" />
      <path d="M0 620 C 220 540, 380 700, 620 620 S 1040 520, 1440 640 L 1440 900 L 0 900 Z" fill="#1f4d38" />
      <path d="M0 700 C 260 640, 500 760, 780 690 S 1180 640, 1440 720 L 1440 900 L 0 900 Z" fill="#163828" />
      <g fill="#0f2a22">
        <path d="M80 640 l40-160 40 160z" /><path d="M180 660 l50-200 50 200z" /><path d="M1180 650 l46-180 46 180z" /><path d="M1300 670 l40-150 40 150z" />
      </g>
      <rect x="980" y="430" width="90" height="70" rx="8" fill="#8a5a32" />
      <polygon points="970,430 1025,380 1080,430" fill="#c9843a" />
      <circle cx="1024" cy="456" r="10" fill="#ffe08a" className="firefly" />
      <path d="M240 760 C 420 700, 520 820, 700 760" stroke="#7ec8e3" strokeWidth="18" fill="none" />
      <rect x="430" y="742" width="160" height="16" rx="6" fill="#c9a36a" />
      {[180, 320, 500, 760, 980].map((x, i) => <circle key={x} cx={x} cy={300 + (i % 3) * 40} r="4" fill="#f7ffb0" className="firefly" />)}
    </svg>
  )
}

function Volcano() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <circle cx="220" cy="160" r="64" fill="#ffd27a" />
      <path d="M0 640 L 280 420 L 520 640 Z" fill="#6a3040" />
      <path d="M860 680 L 1120 300 L 1380 680 Z" fill="#7a3048" />
      <path d="M1080 360 L 1120 300 L 1160 360" fill="#ff6a2a" />
      <path d="M1110 360 C 1120 460, 1100 540, 1130 640" stroke="#ff4d1a" strokeWidth="10" fill="none" />
      <path d="M0 700 C 300 640, 600 760, 900 690 S 1200 640, 1440 720 L 1440 900 L 0 900 Z" fill="#3d6b32" />
      <ellipse cx="180" cy="700" rx="70" ry="28" fill="#2f8a3a" />
      <ellipse cx="260" cy="720" rx="50" ry="22" fill="#3aa34a" />
      <path d="M400 240 q 80 -40 160 0" stroke="#f4d7a8" strokeWidth="8" fill="none" className="floaty" />
    </svg>
  )
}

function Coral() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <circle cx="200" cy="120" r="80" fill="#fff6c8" opacity=".55" />
      <path d="M0 520 C 240 480, 420 580, 700 520 S 1100 470, 1440 540 L 1440 900 L 0 900 Z" fill="#0b6b78" />
      <path d="M0 680 C 280 620, 520 760, 820 680 S 1180 620, 1440 700 L 1440 900 L 0 900 Z" fill="#085864" />
      <path d="M180 820 C 200 640, 160 560, 210 500" stroke="#2fbf8a" strokeWidth="16" fill="none" />
      <path d="M240 830 C 250 660, 280 580, 230 520" stroke="#3ad19a" strokeWidth="14" fill="none" />
      <g transform="translate(980 560)">
        <path d="M0 80 h180 l-20 40 h-140z" fill="#6b3a2a" />
        <rect x="70" y="20" width="16" height="60" fill="#d9c39a" />
        <path d="M86 24 l50 20 h-50z" fill="#f2efe6" />
      </g>
      {[120, 300, 520, 760, 1100].map((x) => <circle key={x} cx={x} cy={240} r="8" fill="#d9fbff" opacity=".7" className="floaty" />)}
    </svg>
  )
}

function Starlight() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 97) % 1440} cy={(i * 53) % 420} r={i % 5 === 0 ? 2.4 : 1.4} fill="#fff" className="firefly" />)}
      <path d="M200 180 L 260 188" stroke="#fff" strokeWidth="3" />
      <ellipse cx="860" cy="280" rx="220" ry="50" fill="#ffffff22" />
      <g transform="translate(760 150)">
        <rect x="40" y="80" width="160" height="90" fill="#d9c8ff" />
        <polygon points="30,80 120,20 210,80" fill="#f0e6ff" />
        <rect x="100" y="110" width="36" height="60" fill="#6b4bb0" />
      </g>
      <path d="M420 520 C 620 460, 820 560, 1080 500" stroke="#ff9ad6" strokeWidth="14" fill="none" />
      <path d="M420 520 C 620 470, 820 550, 1080 510" stroke="#ffe98a" strokeWidth="8" fill="none" />
      <path d="M0 700 C 300 640, 700 760, 1440 680 L 1440 900 L 0 900 Z" fill="#24164a" />
    </svg>
  )
}

function Arcade() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <circle cx="720" cy="520" r="180" fill="#ffb347" opacity=".55" />
      <g stroke="#5cf2ff55" strokeWidth="2">
        {Array.from({ length: 16 }).map((_, i) => <line key={'v' + i} x1={i * 96} y1="520" x2={720 + (i - 8) * 220} y2="900" />)}
        {Array.from({ length: 8 }).map((_, i) => <line key={'h' + i} x1="0" y1={560 + i * 42} x2="1440" y2={560 + i * 42} />)}
      </g>
      {[760, 880, 1000].map((x, i) => (
        <g key={x} transform={`translate(${x} ${470 + (i % 2) * 20})`}>
          <rect width="90" height="140" rx="8" fill="#2a1048" stroke="#ff4fa3" strokeWidth="4" />
          <rect x="16" y="18" width="58" height="40" fill="#5cf2ff" />
        </g>
      ))}
      {[160, 400, 980, 1200].map((x) => <circle key={x} cx={x} cy={200} r="3" fill="#ffe566" className="firefly" />)}
    </svg>
  )
}
