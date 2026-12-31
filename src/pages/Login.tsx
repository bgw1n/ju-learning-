import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PINS, PROFILES, type Role } from '../config'
import { setRole } from '../lib/storage'
import { sfx } from '../lib/sfx'
import { WorldScene } from '../worlds/WorldScene'
import { Mascot } from '../worlds/Mascots'
import { ProfileEmblem } from '../components/ProfileEmblem'
import { ChunkButton } from '../components/ChunkButton'
import { loadUiState } from '../lib/rewards'
import { worldById } from '../worlds/worlds'

const HOME: Record<Role, string> = {
  julianna: '/julianna',
  dorian: '/dorian',
  family: '/family',
  parent: '/parent',
}

export function Login() {
  const nav = useNavigate()
  const [who, setWho] = useState<Role | null>(null)
  const [pin, setPin] = useState('')
  const [bad, setBad] = useState(false)
  const world = loadUiState().activeWorld
  const theme = worldById(world)

  function press(d: string) {
    sfx.tap()
    if (!who) return
    const next = (pin + d).slice(0, 4)
    setPin(next)
    setBad(false)
    if (next.length === 4) {
      if (next === PINS[who]) {
        setRole(who)
        nav(HOME[who])
      } else {
        setBad(true)
        setPin('')
      }
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden" data-screen="login">
      <WorldScene world={world} />
      <div className="relative z-10 mx-auto flex min-h-screen w-[min(1100px,calc(100%-48px))] flex-col items-center justify-center py-10">
        <div className="mb-3 drop-shadow-xl"><Mascot id={theme.mascot} size={128} cheer /></div>
        <h1 className="m-0 text-5xl font-bold text-white drop-shadow">Family Learning Games</h1>
        <p className="mt-2 text-lg font-semibold text-white/90">Who is playing?</p>
        {!who ? (
          <div className="mt-8 grid w-full grid-cols-4 gap-4" data-profile-grid>
            {PROFILES.map((p) => (
              <button key={p.id} data-profile={p.id} className="chunk profile-card min-h-[168px] bg-white text-left" onClick={() => { sfx.tap(); setWho(p.id); setPin('') }}>
                <ProfileEmblem role={p.id} />
                <div className="mt-3 text-2xl font-bold">{p.name}</div>
                <div className="mt-1 text-sm font-semibold text-slate-600">{p.blurb}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-6 w-[360px] rounded-[28px] bg-white p-6 text-center shadow-[0_10px_0_rgba(0,0,0,.18)]" data-pin-pad>
            <div className="text-2xl font-bold">{PROFILES.find((p) => p.id === who)?.name}</div>
            <div className="mt-3 flex justify-center gap-2" aria-label="PIN digits">
              {[0, 1, 2, 3].map((i) => <span key={i} className={`h-4 w-4 rounded-full ${pin.length > i ? 'bg-[#2f6fed]' : 'bg-slate-300'}`} />)}
            </div>
            {bad && <p className="mt-2 text-sm font-bold text-red-600">Try that PIN again.</p>}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '←', '0', 'Back'].map((k) => (
                <button key={k} className="chunk bg-[#eef3ff] py-3" data-pin={k} onClick={() => {
                  if (k === 'Back') { setWho(null); setPin(''); return }
                  if (k === '←') { setPin(pin.slice(0, -1)); return }
                  press(k)
                }}>{k}</button>
              ))}
            </div>
            <ChunkButton tone="ghost" className="mt-4" onClick={() => { setWho(null); setPin('') }}>Choose someone else</ChunkButton>
          </div>
        )}
      </div>
    </div>
  )
}
