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
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="Fern the Fox" className={cheer ? 'floaty' : ''}>
      <ellipse cx="60" cy="104" rx="28" ry="8" fill="#0003" />
      <path d="M28 78c8-28 56-28 64 0 2 16-10 28-32 28S26 94 28 78z" fill="#e07a3d" />
      <path d="M38 40l-10-22 22 12zM82 40l10-22-22 12z" fill="#e07a3d" />
      <circle cx="60" cy="58" r="26" fill="#f0a05a" />
      <circle cx="50" cy="56" r="4" fill="#1d2433" />
      <circle cx="70" cy="56" r="4" fill="#1d2433" />
      <ellipse cx="60" cy="68" rx="8" ry="6" fill="#fff4e8" />
      <circle cx="60" cy="66" r="3" fill="#1d2433" />
      <path d="M44 78c8 8 24 8 32 0" stroke="#1d2433" strokeWidth="3" fill="none" />
      <path d="M86 86c16 4 18 18 6 22" stroke="#c45c28" strokeWidth="8" fill="none" />
    </svg>
  )
}

function Tripp({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="Tripp the Baby Triceratops" className={cheer ? 'floaty' : ''}>
      <ellipse cx="60" cy="104" rx="30" ry="8" fill="#0003" />
      <ellipse cx="62" cy="78" rx="34" ry="24" fill="#6fbf73" />
      <circle cx="48" cy="52" r="24" fill="#86d489" />
      <path d="M30 40l-16-8 10 16zM48 28l0-18 10 16zM70 40l16-10-6 18z" fill="#f2d27a" />
      <circle cx="42" cy="52" r="4" fill="#1d2433" />
      <circle cx="56" cy="52" r="4" fill="#1d2433" />
      <path d="M40 64c6 6 16 6 22 0" stroke="#1d2433" strokeWidth="3" fill="none" />
      <circle cx="86" cy="78" r="8" fill="#5aa85e" />
    </svg>
  )
}

function Pip({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="Pip the Sea Otter" className={cheer ? 'floaty' : ''}>
      <ellipse cx="60" cy="104" rx="30" ry="8" fill="#0003" />
      <ellipse cx="60" cy="74" rx="32" ry="26" fill="#8b5a3c" />
      <circle cx="60" cy="50" r="24" fill="#a56b48" />
      <ellipse cx="60" cy="58" rx="14" ry="10" fill="#f0d2b0" />
      <circle cx="50" cy="48" r="4" fill="#1d2433" />
      <circle cx="70" cy="48" r="4" fill="#1d2433" />
      <circle cx="60" cy="58" r="3" fill="#1d2433" />
      <path d="M50 66c6 6 14 6 20 0" stroke="#1d2433" strokeWidth="3" fill="none" />
      <ellipse cx="34" cy="78" rx="10" ry="6" fill="#7a4c32" />
      <ellipse cx="86" cy="78" rx="10" ry="6" fill="#7a4c32" />
    </svg>
  )
}

function Luna({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="Luna the Spark Dragon" className={cheer ? 'floaty' : ''}>
      <ellipse cx="60" cy="104" rx="28" ry="8" fill="#0003" />
      <path d="M30 80c0-24 18-40 34-40 20 0 34 16 34 38 0 16-12 26-32 26S30 96 30 80z" fill="#8d6bff" />
      <path d="M78 42c18-8 28 8 18 20" fill="#c9b6ff" />
      <path d="M40 36l-8-16 16 8z" fill="#f7d36a" />
      <circle cx="52" cy="62" r="4" fill="#1d2433" />
      <circle cx="70" cy="62" r="4" fill="#1d2433" />
      <path d="M52 76c8 6 16 6 22 0" stroke="#1d2433" strokeWidth="3" fill="none" />
      <circle cx="88" cy="50" r="4" fill="#ffe98a" />
    </svg>
  )
}

function Pixel({ size, cheer }: { size: number; cheer?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-label="Pixel the Bot" className={cheer ? 'floaty' : ''}>
      <ellipse cx="60" cy="104" rx="26" ry="8" fill="#0003" />
      <rect x="34" y="34" width="52" height="44" rx="8" fill="#5cf2ff" />
      <rect x="42" y="46" width="12" height="12" fill="#1a0533" />
      <rect x="66" y="46" width="12" height="12" fill="#1a0533" />
      <rect x="48" y="64" width="24" height="6" fill="#1a0533" />
      <rect x="40" y="78" width="40" height="20" rx="4" fill="#ff4fa3" />
      <rect x="54" y="22" width="12" height="12" fill="#ffe566" />
    </svg>
  )
}
