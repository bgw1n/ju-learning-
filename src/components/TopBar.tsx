import { Link } from 'react-router-dom'
import { loadUiState, saveUiState } from '../lib/rewards'
import { setRole } from '../lib/storage'
import { ChunkButton } from './ChunkButton'
import { useState } from 'react'

export function TopBar({ title, stars, tokens }: { title: string; stars?: boolean; tokens?: number }) {
  const [ui, setUi] = useState(loadUiState())
  const mute = ui.settings.mute
  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-6 py-3" data-top-bar>
      <div className="flex items-center gap-3">
        <Link to="/" onClick={() => setRole(null)} className="chunk bg-white/90 text-sm" data-logout>Log out</Link>
        <h1 className="m-0 text-2xl font-bold text-white drop-shadow">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {stars && <span className="rounded-full bg-black/30 px-3 py-1 font-bold text-[#ffe08a]" data-stars={ui.stars}>★ {ui.stars}</span>}
        {typeof tokens === 'number' && <span className="rounded-full bg-black/30 px-3 py-1 font-bold text-[#ffe08a]" data-tokens={tokens}>Tokens {tokens}</span>}
        <Link to="/shop" className="chunk bg-white/90 text-sm">Shop</Link>
        <Link to="/album" className="chunk bg-white/90 text-sm">Cards</Link>
        <Link to="/worlds" className="chunk bg-white/90 text-sm">Worlds</Link>
        <Link to="/milestones" className="chunk bg-white/90 text-sm">Trophies</Link>
        <ChunkButton tone="ghost" className="text-sm" data-mute onClick={() => {
          const next = loadUiState()
          next.settings.mute = !next.settings.mute
          saveUiState(next)
          setUi(next)
        }}>{mute ? 'Unmute' : 'Mute'}</ChunkButton>
      </div>
    </header>
  )
}
