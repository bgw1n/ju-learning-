import type { CardDef } from '../lib/rewards'

export function CardArt({ card, locked }: { card: CardDef; locked?: boolean }) {
  return (
    <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden="true">
      <rect width="200" height="150" fill={sceneFill(card.world)} />
      {card.world === 'whisperwood' && <WhisperMini />}
      {card.world === 'volcano' && <VolcanoMini />}
      {card.world === 'coral' && <CoralMini />}
      {card.world === 'starlight' && <StarMini />}
      {card.world === 'arcade' && <ArcadeMini />}
      <g opacity={locked ? 0.28 : 1} transform="translate(50 28)">
        {motif(card.id, locked)}
      </g>
    </svg>
  )
}

function sceneFill(world: CardDef['world']) {
  if (world === 'volcano') return '#ff8a3d'
  if (world === 'coral') return '#1aa0b0'
  if (world === 'starlight') return '#2a1658'
  if (world === 'arcade') return '#6a1868'
  return '#f0b36a'
}

function WhisperMini() {
  return (
    <g>
      <circle cx="160" cy="28" r="16" fill="#fff3c4" />
      <path d="M0 110 C 50 90, 90 120, 140 100 S 180 90, 200 110 L 200 150 L 0 150 Z" fill="#1f6a3c" />
      <polygon points="20,110 36,70 52,110" fill="#0f3d28" />
      <polygon points="150,112 168,68 186,112" fill="#0f3d28" />
    </g>
  )
}

function VolcanoMini() {
  return (
    <g>
      <circle cx="36" cy="28" r="14" fill="#ffe7a3" />
      <path d="M110 120 L 150 50 L 190 120 Z" fill="#7a3048" />
      <path d="M0 120 C 60 100, 120 130, 200 110 L 200 150 L 0 150 Z" fill="#3d6b32" />
    </g>
  )
}

function CoralMini() {
  return (
    <g>
      <circle cx="40" cy="24" r="12" fill="#fff6c8" opacity=".7" />
      <path d="M0 100 C 50 80, 110 120, 200 96 L 200 150 L 0 150 Z" fill="#085864" />
      <path d="M20 140 C 28 100, 16 80, 30 60" stroke="#2fbf8a" strokeWidth="6" fill="none" />
    </g>
  )
}

function StarMini() {
  return (
    <g>
      <circle cx="30" cy="24" r="10" fill="#fff4cc" />
      <circle cx="80" cy="20" r="2" fill="#fff" />
      <circle cx="140" cy="36" r="2" fill="#fff" />
      <path d="M0 120 C 70 100, 130 130, 200 110 L 200 150 L 0 150 Z" fill="#24164a" />
    </g>
  )
}

function ArcadeMini() {
  return (
    <g>
      <circle cx="100" cy="70" r="28" fill="#ffb347" />
      <path d="M0 110 L 200 110 L 200 150 L 0 150 Z" fill="#1a0533" />
      <rect x="16" y="78" width="22" height="34" rx="3" fill="#2a1048" stroke="#ff4fa3" />
      <rect x="162" y="74" width="22" height="38" rx="3" fill="#2a1048" stroke="#5cf2ff" />
    </g>
  )
}

function motif(id: string, locked?: boolean) {
  const ink = locked ? '#1d2433' : undefined
  if (id === 'fern-fox') {
    return (
      <g>
        <ellipse cx="50" cy="78" rx="28" ry="22" fill={ink || '#e07a3d'} />
        <circle cx="50" cy="48" r="22" fill={ink || '#f0a05a'} />
        <path d="M34 34 L26 14 L46 28 Z" fill={ink || '#e07a3d'} />
        <path d="M66 34 L74 14 L54 28 Z" fill={ink || '#e07a3d'} />
        {!locked && <><circle cx="42" cy="46" r="3.4" fill="#1d2433" /><circle cx="58" cy="46" r="3.4" fill="#1d2433" /><circle cx="43.2" cy="44.8" r="1.2" fill="#fff" /><circle cx="59.2" cy="44.8" r="1.2" fill="#fff" /><ellipse cx="50" cy="56" rx="8" ry="5" fill="#fff4e8" /><path d="M44 62c4 4 8 4 12 0" stroke="#1d2433" strokeWidth="1.6" fill="none" /></>}
      </g>
    )
  }
  if (id === 'lantern-owl') {
    return (
      <g>
        <ellipse cx="50" cy="58" rx="26" ry="30" fill={ink || '#c9a36a'} />
        <circle cx="40" cy="52" r="8" fill={ink || '#fff'} />
        <circle cx="60" cy="52" r="8" fill={ink || '#fff'} />
        {!locked && <><circle cx="40" cy="52" r="3" fill="#1d2433" /><circle cx="60" cy="52" r="3" fill="#1d2433" /></>}
        <path d="M46 64 L50 72 L54 64" fill={ink || '#f5c542'} />
      </g>
    )
  }
  if (id === 'creek-frog') {
    return (
      <g>
        <ellipse cx="50" cy="64" rx="28" ry="20" fill={ink || '#3ecf6a'} />
        <circle cx="36" cy="48" r="10" fill={ink || '#3ecf6a'} />
        <circle cx="64" cy="48" r="10" fill={ink || '#3ecf6a'} />
        {!locked && <><circle cx="36" cy="48" r="3" fill="#1d2433" /><circle cx="64" cy="48" r="3" fill="#1d2433" /></>}
      </g>
    )
  }
  if (id === 'firefly-jar') {
    return (
      <g>
        <rect x="32" y="28" width="36" height="56" rx="10" fill={ink || '#d9fbff'} opacity=".85" />
        <rect x="38" y="20" width="24" height="10" rx="3" fill={ink || '#c9a36a'} />
        {!locked && <><circle cx="44" cy="50" r="4" fill="#f7ffb0" /><circle cx="58" cy="62" r="3" fill="#f7ffb0" /></>}
      </g>
    )
  }
  if (id === 'tripp-tops') {
    return (
      <g>
        <ellipse cx="54" cy="70" rx="30" ry="22" fill={ink || '#6fbf73'} />
        <circle cx="40" cy="50" r="20" fill={ink || '#86d489'} />
        <path d="M24 42 L12 34 L22 54 Z" fill={ink || '#f2d27a'} />
        <path d="M38 32 L40 14 L50 32 Z" fill={ink || '#f2d27a'} />
      </g>
    )
  }
  if (id === 'amber-egg') {
    return <ellipse cx="50" cy="62" rx="24" ry="30" fill={ink || '#f0b429'} />
  }
  if (id === 'fern-frond') {
    return (
      <g fill={ink || '#2f8a3a'}>
        <path d="M50 100 C 30 60, 20 40, 48 16 C 58 44, 60 72, 50 100" />
        <path d="M50 100 C 70 60, 86 42, 62 16 C 52 44, 50 72, 50 100" />
      </g>
    )
  }
  if (id === 'sky-ptero') {
    return (
      <g>
        <path d="M10 60 Q 50 20 90 60 Q 50 48 10 60" fill={ink || '#f4d7a8'} />
        <ellipse cx="50" cy="62" rx="12" ry="8" fill={ink || '#e0b87a'} />
      </g>
    )
  }
  if (id === 'pip-otter') {
    return (
      <g>
        <ellipse cx="50" cy="70" rx="28" ry="22" fill={ink || '#8b5a3c'} />
        <circle cx="50" cy="46" r="20" fill={ink || '#a56b48'} />
        <ellipse cx="50" cy="52" rx="10" ry="7" fill={ink || '#f0d2b0'} />
      </g>
    )
  }
  if (id === 'pearl-shell') {
    return (
      <g>
        <ellipse cx="50" cy="64" rx="30" ry="20" fill={ink || '#f4d7e8'} />
        <circle cx="50" cy="60" r="8" fill={ink || '#fff'} />
      </g>
    )
  }
  if (id === 'bubble-wand') {
    return (
      <g>
        <rect x="46" y="40" width="8" height="50" rx="3" fill={ink || '#d9c39a'} />
        <circle cx="50" cy="32" r="16" fill="none" stroke={ink || '#d9fbff'} strokeWidth="4" />
      </g>
    )
  }
  if (id === 'pirate-map') {
    return (
      <g>
        <rect x="24" y="30" width="52" height="64" rx="4" fill={ink || '#f4e6c8'} />
        <path d="M34 50 h32 M34 62 h24 M34 74 h28" stroke={ink || '#8a5a32'} strokeWidth="3" />
      </g>
    )
  }
  if (id === 'luna-dragon') {
    return (
      <g>
        <ellipse cx="50" cy="64" rx="28" ry="24" fill={ink || '#8d6bff'} />
        <path d="M70 40 c16-8 22 10 12 18" fill={ink || '#c9b6ff'} />
        <path d="M36 36 L28 18 L48 32 Z" fill={ink || '#f7d36a'} />
      </g>
    )
  }
  if (id === 'rune-stone') {
    return (
      <g>
        <rect x="32" y="28" width="36" height="64" rx="8" fill={ink || '#6b4bb0'} />
        <path d="M42 50 h16 M50 42 v24" stroke={ink || '#ffe98a'} strokeWidth="3" />
      </g>
    )
  }
  if (id === 'star-crumb') {
    return <path d="M50 20 l8 22 24 2-18 14 6 22-20-12-20 12 6-22-18-14 24-2z" fill={ink || '#ffe98a'} />
  }
  if (id === 'crown-chest') {
    return <path d="M22 70 L30 36 L50 54 L70 36 L78 70 Z" fill={ink || '#ffe98a'} />
  }
  if (id === 'pixel-bot') {
    return (
      <g>
        <rect x="28" y="36" width="44" height="36" rx="6" fill={ink || '#5cf2ff'} />
        <rect x="36" y="76" width="28" height="18" rx="4" fill={ink || '#ff4fa3'} />
      </g>
    )
  }
  if (id === 'neon-coin') {
    return <circle cx="50" cy="60" r="24" fill={ink || '#ffe566'} />
  }
  if (id === 'power-up') {
    return <path d="M50 22 L62 54 L50 50 L38 82 L50 58 L62 62 Z" fill={ink || '#5cf2ff'} />
  }
  return (
    <g>
      <rect x="28" y="36" width="44" height="48" rx="6" fill={ink || '#f5c542'} />
      <rect x="36" y="48" width="28" height="12" fill={ink || '#1a0533'} />
    </g>
  )
}
