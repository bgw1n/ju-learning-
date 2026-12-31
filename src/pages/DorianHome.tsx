import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TopBar } from '../components/TopBar'
import { WorldScene } from '../worlds/WorldScene'
import { Mascot } from '../worlds/Mascots'
import { loadUiState, grantCard, type CardDef } from '../lib/rewards'
import { worldById } from '../worlds/worlds'
import { ensureToday, GAMES, isUnlocked, nextIndex, openChest, SHELF_GAMES, tokenTotals } from '../lib/daily'
import type { PlanDay } from '../lib/storage'
import { QuestTrail } from '../components/QuestTrail'
import { Celebration } from '../components/Celebration'
import { sfx } from '../lib/sfx'
import { say } from '../lib/speech'
import { ChunkButton } from '../components/ChunkButton'

export function DorianHome() {
  const nav = useNavigate()
  const ui = loadUiState()
  const theme = worldById(ui.activeWorld)
  const [day, setDay] = useState<PlanDay | null>(null)
  const [cele, setCele] = useState(false)
  const [card, setCard] = useState<CardDef | null>(null)
  const tokens = tokenTotals()

  useEffect(() => {
    ensureToday().then(setDay)
    say('Hi Dorian! Let’s play today’s map.')
  }, [])

  if (!day) return <div className="min-h-screen bg-[#1b2a4a] p-10 text-white">Loading map…</div>
  const next = nextIndex(day)

  return (
    <div className="relative min-h-screen overflow-hidden" data-screen="dorian">
      <WorldScene world={ui.activeWorld} />
      <TopBar title="Dorian" tokens={tokens.today} />
      <div className="relative z-10 mx-auto w-[min(1180px,calc(100%-48px))] pb-10">
        <div className="flex items-center gap-4">
          <Mascot id={theme.mascot} size={96} cheer />
          <div>
            <h2 className="m-0 text-3xl font-bold text-white">Today’s Adventure Map</h2>
            <p className="text-white/90">Five stops, then the treasure chest. Each stop is 2 tokens.</p>
          </div>
        </div>
        <QuestTrail
          stops={day.stops.map((s, i) => ({
            id: s.slot,
            title: s.title,
            detail: s.detail,
            icon: s.icon,
            state: s.done ? 'done' : !isUnlocked(day, i) ? 'locked' : i === next ? 'next' : 'open',
          }))}
          chest={day.chest ? 'done' : day.stops.every((s) => s.done) ? 'next' : 'locked'}
          onStop={(id) => {
            const stop = day.stops.find((s) => s.slot === id)
            if (!stop) return
            if (stop.slot === 'bonus' && !stop.activity) {
              const pick = stop.choices[0] || 'rhyme'
              nav('/kinder/' + pick + '?slot=bonus')
              return
            }
            nav('/kinder/' + (stop.activity || 'warmup') + '?slot=' + stop.slot)
          }}
          onChest={() => {
            openChest()
            const c = grantCard('map')
            sfx.chest('dorian')
            setCard(c)
            setCele(true)
            ensureToday().then(setDay)
          }}
        />
        {(day.freePlay || day.chest) && (
          <section className="mt-2 rounded-[24px] bg-white/90 p-5" data-free-play>
            <h3 className="mt-0 text-2xl font-bold">Free Play · 20 shelf games</h3>
            <div className="grid grid-cols-5 gap-3">
              {SHELF_GAMES.map((id) => (
                <Link key={id} to={'/kinder/' + id} className="chunk bg-[#eef3ff]" data-shelf={id}>{GAMES[id].icon} {GAMES[id].title}</Link>
              ))}
            </div>
          </section>
        )}
        <div className="mt-4">
          <ChunkButton tone="ghost" onClick={() => nav('/kinder/count')}>Play Count</ChunkButton>
        </div>
      </div>
      {cele && <Celebration title="Mission done!" mascot={theme.mascot} card={card} onClose={() => setCele(false)} />}
    </div>
  )
}
