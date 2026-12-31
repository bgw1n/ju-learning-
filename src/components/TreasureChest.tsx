import type { WorldId } from '../lib/rewards'

export function TreasureChest({
  world,
  state,
  onClick,
  compact,
}: {
  world: WorldId
  state: 'locked' | 'next' | 'done'
  onClick: () => void
  compact?: boolean
}) {
  const sparkle = state === 'next'
  return (
    <button
      type="button"
      data-chest={state}
      disabled={state === 'locked'}
      onClick={onClick}
      className={`chest-btn ${sparkle ? 'chest-ready' : ''} ${state === 'locked' ? 'chest-locked' : ''}`}
      aria-label={state === 'done' ? 'Chest opened' : 'Treasure chest'}
    >
      <svg width={compact ? 96 : 176} height={compact ? 78 : 142} viewBox="0 0 118 96" aria-hidden="true">
        {world === 'volcano' && <EggChest open={state === 'done'} />}
        {world === 'coral' && <BarnacleChest open={state === 'done'} />}
        {world === 'starlight' && <CrownChest open={state === 'done'} />}
        {world === 'arcade' && <ArcadeChest open={state === 'done'} />}
        {world === 'whisperwood' && <OakChest open={state === 'done'} />}
      </svg>
      <span className="chest-label">{state === 'done' ? 'Opened!' : state === 'next' ? 'Open chest' : 'Treasure'}</span>
      {sparkle && (
        <>
          <i className="spark s1" />
          <i className="spark s2" />
          <i className="spark s3" />
        </>
      )}
    </button>
  )
}

function OakChest({ open }: { open: boolean }) {
  return (
    <g>
      <ellipse cx="59" cy="88" rx="40" ry="6" fill="#0003" />
      <rect x="16" y="42" width="86" height="40" rx="8" fill="#8a5a32" />
      <rect x="16" y="42" width="86" height="12" fill="#a56a38" />
      <path d={open ? 'M16 42 Q59 8 102 42' : 'M16 42 Q59 18 102 42'} fill="#c9843a" />
      <rect x="52" y="54" width="14" height="16" rx="3" fill="#f5c542" />
      <circle cx="59" cy="62" r="3" fill="#8a5a32" />
      <rect x="22" y="50" width="10" height="24" rx="2" fill="#6b4226" />
      <rect x="86" y="50" width="10" height="24" rx="2" fill="#6b4226" />
    </g>
  )
}

function EggChest({ open }: { open: boolean }) {
  return (
    <g>
      <ellipse cx="59" cy="88" rx="40" ry="6" fill="#0003" />
      <rect x="18" y="50" width="82" height="32" rx="8" fill="#8a4b24" />
      <rect x="18" y="50" width="82" height="10" fill="#a85a2c" />
      <ellipse cx="59" cy="48" rx="22" ry="26" fill="#f0b429" />
      <ellipse cx="52" cy="38" rx="7" ry="6" fill="#ffe9a0" />
      <path d={open ? 'M18 50 Q59 16 100 50' : 'M18 50 Q59 28 100 50'} fill="#c9843a" />
      <rect x="52" y="60" width="14" height="12" rx="3" fill="#ffe08a" />
      <circle cx="59" cy="66" r="2.5" fill="#8a4b24" />
    </g>
  )
}

function BarnacleChest({ open }: { open: boolean }) {
  return (
    <g>
      <ellipse cx="59" cy="88" rx="40" ry="6" fill="#0003" />
      <rect x="18" y="44" width="82" height="38" rx="10" fill="#3d6b78" />
      <path d={open ? 'M18 44 Q59 10 100 44' : 'M18 44 Q59 20 100 44'} fill="#5a8a96" />
      <circle cx="34" cy="62" r="6" fill="#d9c39a" />
      <circle cx="84" cy="66" r="5" fill="#d9c39a" />
      <rect x="52" y="56" width="14" height="14" rx="3" fill="#ffe9a0" />
    </g>
  )
}

function CrownChest({ open }: { open: boolean }) {
  return (
    <g>
      <ellipse cx="59" cy="88" rx="40" ry="6" fill="#0003" />
      <rect x="18" y="46" width="82" height="36" rx="8" fill="#6b4bb0" />
      <path d={open ? 'M18 46 Q59 12 100 46' : 'M18 46 Q59 22 100 46'} fill="#8d6bff" />
      <path d="M40 40 L48 24 L59 36 L70 24 L78 40 Z" fill="#ffe98a" />
      <circle cx="48" cy="28" r="3" fill="#ff9ad6" />
      <circle cx="70" cy="28" r="3" fill="#7ee0d6" />
    </g>
  )
}

function ArcadeChest({ open }: { open: boolean }) {
  return (
    <g>
      <ellipse cx="59" cy="88" rx="40" ry="6" fill="#0003" />
      <rect x="18" y="40" width="82" height="42" rx="8" fill="#f5c542" />
      <path d={open ? 'M18 40 Q59 8 100 40' : 'M18 40 Q59 18 100 40'} fill="#ffe08a" />
      <rect x="28" y="52" width="62" height="18" rx="4" fill="#1a0533" />
      <text x="59" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5cf2ff">HI</text>
    </g>
  )
}
