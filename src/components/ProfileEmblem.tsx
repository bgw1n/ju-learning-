import type { Role } from '../config'

export function ProfileEmblem({ role }: { role: Role }) {
  return (
    <span className="emblem overflow-hidden p-0" style={{ background: bg(role) }}>
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        {role === 'julianna' && <JuliannaFace />}
        {role === 'dorian' && <DorianFace />}
        {role === 'family' && <FamilyMark />}
        {role === 'parent' && <ParentMark />}
      </svg>
    </span>
  )
}

function bg(role: Role) {
  if (role === 'julianna') return '#ffe08a'
  if (role === 'dorian') return '#f0a05a'
  if (role === 'family') return '#7ee0d6'
  return '#c9b6ff'
}

function JuliannaFace() {
  return (
    <g>
      <circle cx="22" cy="24" r="12" fill="#f4c7a1" />
      <path d="M10 22c2-12 22-12 24 0" fill="#5a341c" />
      <circle cx="18" cy="24" r="1.6" fill="#1d2433" />
      <circle cx="26" cy="24" r="1.6" fill="#1d2433" />
      <path d="M18 29c3 3 6 3 9 0" stroke="#1d2433" strokeWidth="1.6" fill="none" />
      <path d="M30 12 l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#f5c542" />
    </g>
  )
}

function DorianFace() {
  return (
    <g>
      <circle cx="22" cy="25" r="12" fill="#f0c39a" />
      <path d="M11 20c3-10 20-10 22 1" fill="#3d2918" />
      <circle cx="18" cy="25" r="1.6" fill="#1d2433" />
      <circle cx="26" cy="25" r="1.6" fill="#1d2433" />
      <path d="M18 30c3 2 6 2 9 0" stroke="#1d2433" strokeWidth="1.6" fill="none" />
      <ellipse cx="33" cy="16" rx="6" ry="4" fill="#6fbf73" />
      <circle cx="36" cy="15" r="1" fill="#1d2433" />
    </g>
  )
}

function FamilyMark() {
  return (
    <g>
      <circle cx="16" cy="20" r="6" fill="#f4c7a1" />
      <circle cx="28" cy="20" r="6" fill="#f0c39a" />
      <rect x="10" y="26" width="24" height="10" rx="5" fill="#1f8a7a" />
      <circle cx="22" cy="14" r="4" fill="#ffe08a" />
    </g>
  )
}

function ParentMark() {
  return (
    <g>
      <rect x="10" y="10" width="24" height="26" rx="4" fill="#fff" />
      <rect x="14" y="16" width="16" height="3" rx="1" fill="#6b4bb0" />
      <rect x="14" y="22" width="12" height="3" rx="1" fill="#8d6bff" />
      <rect x="14" y="28" width="14" height="3" rx="1" fill="#c9b6ff" />
    </g>
  )
}
