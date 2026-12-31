type Props = { id: string; size?: number; cheer?: boolean }

export function Mascot({ id, size = 120, cheer }: Props) {
  const s = size
  if (id === 'tripp') return <Tripp size={s} cheer={cheer} />
  if (id === 'pip') return <Pip size={s} cheer={cheer} />
  if (id === 'luna') return <Luna size={s} cheer={cheer} />
  if (id === 'pixel') return <Pixel size={s} cheer={cheer} />
  return <Fern size={s} cheer={cheer} />
}

function Fern({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-label="Fern the Fox" className={cheer ? 'floaty' : ''}>
      <ellipse cx="70" cy="126" rx="34" ry="8" fill="#0003" />
      <path d="M98 96c22 6 26 28 8 34-8-10-16-18-8-34z" fill="#c45c28" />
      <path d="M104 108c10 4 12 14 4 18" stroke="#f0a05a" strokeWidth="5" fill="none" />
      <path d="M34 88c8-34 64-34 72 0 2 20-12 34-36 34S32 108 34 88z" fill="#d96b32" />
      <path d="M40 92c10-22 50-22 60 0 0 16-12 26-30 26S40 108 40 92z" fill="#f0a05a" />
      <path d="M42 46 L28 16 L58 36 Z" fill="#e07a3d" />
      <path d="M98 46 L112 16 L82 36 Z" fill="#e07a3d" />
      <path d="M44 42 L36 24 L54 36 Z" fill="#f6d2b0" />
      <path d="M96 42 L104 24 L86 36 Z" fill="#f6d2b0" />
      <circle cx="70" cy="64" r="30" fill="#f4b06a" />
      <ellipse cx="70" cy="76" rx="16" ry="12" fill="#fff4e8" />
      <ellipse cx="58" cy="60" rx="6" ry="7" fill="#1d2433" />
      <ellipse cx="82" cy="60" rx="6" ry="7" fill="#1d2433" />
      <circle cx="60" cy="58" r="2.2" fill="#fff" />
      <circle cx="84" cy="58" r="2.2" fill="#fff" />
      <ellipse cx="50" cy="72" rx="6" ry="3.5" fill="#ff8a8a" opacity=".7" />
      <ellipse cx="90" cy="72" rx="6" ry="3.5" fill="#ff8a8a" opacity=".7" />
      <ellipse cx="70" cy="74" rx="4" ry="3" fill="#1d2433" />
      <path d="M58 84c8 8 16 8 24 0" stroke="#1d2433" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M48 96c8 10 36 10 44 0" stroke="#3d8a4a" strokeWidth="8" fill="none" />
      <path d="M86 98 l10 14 8-10" fill="#7dce82" />
    </svg>
  )
}

function Tripp({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-label="Tripp the Baby Triceratops" className={cheer ? 'floaty' : ''}>
      <ellipse cx="70" cy="126" rx="36" ry="8" fill="#0003" />
      <ellipse cx="78" cy="92" rx="40" ry="28" fill="#5eae64" />
      <ellipse cx="78" cy="88" rx="32" ry="20" fill="#7dce82" />
      <circle cx="54" cy="60" r="28" fill="#86d489" />
      <path d="M28 50 L8 38 L26 64 Z" fill="#f2d27a" />
      <path d="M50 34 L52 8 L66 34 Z" fill="#f2d27a" />
      <path d="M78 48 L100 34 L86 66 Z" fill="#f2d27a" />
      <path d="M30 62 Q54 78 82 60 Q70 86 40 78 Z" fill="#f6e2a0" />
      <ellipse cx="46" cy="58" rx="5.5" ry="6.5" fill="#1d2433" />
      <ellipse cx="64" cy="58" rx="5.5" ry="6.5" fill="#1d2433" />
      <circle cx="48" cy="56" r="2" fill="#fff" />
      <circle cx="66" cy="56" r="2" fill="#fff" />
      <ellipse cx="40" cy="68" rx="5" ry="3" fill="#ff8a8a" opacity=".65" />
      <path d="M46 72c8 7 18 7 24 0" stroke="#1d2433" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="104" cy="90" r="9" fill="#4e9a54" />
      <path d="M40 104 h16 v12 h-16zM78 106 h16 v12 h-16z" fill="#4e9a54" />
    </svg>
  )
}

function Pip({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-label="Pip the Sea Otter" className={cheer ? 'floaty' : ''}>
      <ellipse cx="70" cy="126" rx="36" ry="8" fill="#0003" />
      <ellipse cx="70" cy="88" rx="38" ry="30" fill="#7a4c32" />
      <ellipse cx="70" cy="84" rx="30" ry="22" fill="#a56b48" />
      <circle cx="70" cy="56" r="28" fill="#b57852" />
      <ellipse cx="48" cy="40" rx="8" ry="10" fill="#8b5a3c" />
      <ellipse cx="92" cy="40" rx="8" ry="10" fill="#8b5a3c" />
      <ellipse cx="70" cy="66" rx="16" ry="12" fill="#f0d2b0" />
      <ellipse cx="58" cy="52" rx="5.5" ry="6.5" fill="#1d2433" />
      <ellipse cx="82" cy="52" rx="5.5" ry="6.5" fill="#1d2433" />
      <circle cx="60" cy="50" r="2" fill="#fff" />
      <circle cx="84" cy="50" r="2" fill="#fff" />
      <ellipse cx="70" cy="64" rx="4" ry="3" fill="#1d2433" />
      <path d="M60 74c6 6 14 6 20 0" stroke="#1d2433" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="90" rx="12" ry="7" fill="#6b402c" />
      <ellipse cx="102" cy="90" rx="12" ry="7" fill="#6b402c" />
      <circle cx="70" cy="96" r="8" fill="#f4e6c8" />
      <circle cx="70" cy="96" r="4" fill="#ffe9a0" />
    </svg>
  )
}

function Luna({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-label="Luna the Spark Dragon" className={cheer ? 'floaty' : ''}>
      <ellipse cx="70" cy="126" rx="34" ry="8" fill="#0003" />
      <path d="M34 92c0-30 22-50 42-50 24 0 42 20 42 48 0 20-16 32-40 32S34 112 34 92z" fill="#7a58ef" />
      <path d="M42 94c4-22 20-36 36-36 18 0 30 14 30 34 0 14-12 24-30 24S42 108 42 94z" fill="#a78bff" />
      <path d="M96 48c24-12 36 12 22 28-8-8-16-16-22-28z" fill="#c9b6ff" />
      <path d="M44 40 L32 16 L58 34 Z" fill="#f7d36a" />
      <path d="M78 36 L86 12 L98 38 Z" fill="#f7d36a" />
      <ellipse cx="60" cy="70" rx="6" ry="7" fill="#1d2433" />
      <ellipse cx="82" cy="70" rx="6" ry="7" fill="#1d2433" />
      <circle cx="62" cy="68" r="2.2" fill="#fff" />
      <circle cx="84" cy="68" r="2.2" fill="#fff" />
      <path d="M60 86c8 7 18 7 26 0" stroke="#1d2433" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="104" cy="56" r="5" fill="#ffe98a" className="firefly" />
      <circle cx="114" cy="46" r="3" fill="#fff" className="firefly" />
      <path d="M48 108 h14 v12 h-14zM80 108 h14 v12 h-14z" fill="#6b4bb0" />
    </svg>
  )
}

function Pixel({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-label="Pixel the Bot" className={cheer ? 'floaty' : ''}>
      <ellipse cx="70" cy="126" rx="30" ry="8" fill="#0003" />
      <rect x="62" y="14" width="16" height="16" rx="3" fill="#ffe566" />
      <rect x="68" y="8" width="4" height="10" fill="#5cf2ff" />
      <rect x="36" y="32" width="68" height="52" rx="10" fill="#3ad4e6" />
      <rect x="42" y="38" width="56" height="40" rx="8" fill="#5cf2ff" />
      <rect x="50" y="50" width="14" height="14" rx="2" fill="#1a0533" />
      <rect x="76" y="50" width="14" height="14" rx="2" fill="#1a0533" />
      <rect x="53" y="53" width="5" height="5" fill="#fff" />
      <rect x="79" y="53" width="5" height="5" fill="#fff" />
      <rect x="54" y="70" width="32" height="6" rx="2" fill="#1a0533" />
      <rect x="44" y="86" width="52" height="26" rx="6" fill="#ff4fa3" />
      <rect x="58" y="94" width="24" height="8" rx="2" fill="#ffe566" />
      <rect x="28" y="90" width="14" height="10" rx="3" fill="#5cf2ff" />
      <rect x="98" y="90" width="14" height="10" rx="3" fill="#5cf2ff" />
    </svg>
  )
}
