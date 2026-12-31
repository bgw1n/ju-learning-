export function StopIcon({ id, locked }: { id: string; locked?: boolean }) {
  if (locked) {
    return (
      <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
        <rect x="10" y="18" width="22" height="16" rx="4" fill="#e8eef8" />
        <path d="M15 18 v-5 a6 6 0 0 1 12 0 v5" stroke="#e8eef8" strokeWidth="3.5" fill="none" />
        <circle cx="21" cy="26" r="2.4" fill="#5b6780" />
      </svg>
    )
  }
  const key = id.toLowerCase()
  if (key.includes('warm') || key.includes('spell')) return <SunIcon />
  if (key.includes('new') || key.includes('read')) return <BookIcon />
  if (key.includes('review') || key.includes('math')) return <StarIcon />
  if (key.includes('fix')) return <WrenchIcon />
  if (key.includes('bonus')) return <CrownIcon />
  return <StarIcon />
}

function SunIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <circle cx="21" cy="21" r="8" fill="#fff4c2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x="19.5" y="4" width="3" height="7" rx="1.5" fill="#fff4c2" transform={`rotate(${a} 21 21)`} />
      ))}
    </svg>
  )
}

function BookIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M8 10 h12 a4 4 0 0 1 4 4 v18 H12 a4 4 0 0 0-4 4 z" fill="#fff" />
      <path d="M34 10 H22 a4 4 0 0 0-4 4 v18 h12 a4 4 0 0 1 4 4 z" fill="#e8f3ff" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M21 6 l4.2 9.2 10 .9-7.6 6.6 2.3 9.8L21 27.6 12.1 32.5l2.3-9.8-7.6-6.6 10-.9z" fill="#fff4c2" />
    </svg>
  )
}

function WrenchIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M26 8 a8 8 0 0 0-7 12 L8 31 l4 4 11-11 a8 8 0 0 0 12-7 l-5 2-3-3z" fill="#fff" />
    </svg>
  )
}

function CrownIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M7 28 L11 12 l10 8 10-8 4 16 z" fill="#fff4c2" />
      <rect x="8" y="28" width="26" height="6" rx="2" fill="#ffe08a" />
    </svg>
  )
}
