import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TopBar } from '../components/TopBar'
import { WorldScene } from '../worlds/WorldScene'
import { Mascot } from '../worlds/Mascots'
import { loadUiState } from '../lib/rewards'
import { worldById } from '../worlds/worlds'
import { JULIANNA_STOPS, juliannaQuestToday, openJuliannaChest } from '../lib/quest'
import { QuestTrail } from '../components/QuestTrail'
import { Celebration } from '../components/Celebration'
import { grantCard, type CardDef } from '../lib/rewards'
import { sfx } from '../lib/sfx'
import { currentWeek } from '../lib/data'
import { ChunkButton } from '../components/ChunkButton'

const GAMES = [
  { id: 'unscramble', title: 'Unscramble', blurb: 'Tap letters to build the word' },
  { id: 'hangman', title: 'Grow the Flower', blurb: 'Find letters and grow a flower' },
  { id: 'match', title: 'Word Match', blurb: 'Match clues and syllables' },
  { id: 'listen', title: 'Listen and Type', blurb: 'Hear the word, then type it' },
  { id: 'clap', title: 'Clap the Beats', blurb: 'Count syllables' },
  { id: 'review', title: 'Review', blurb: 'Practice missed words' },
  { id: 'test', title: 'Spelling Test', blurb: 'Listen and type each word' },
  { id: 'flash', title: 'Math Fact Flash Cards', blurb: 'Adding and taking away' },
  { id: 'multiply', title: 'Multiplication 2s 5s 10s', blurb: 'New flash cards' },
  { id: 'reading', title: 'Reading Speed', blurb: 'Flash practice and a one-minute read' },
]

export function JuliannaHome() {
  const nav = useNavigate()
  const ui = loadUiState()
  const theme = worldById(ui.activeWorld)
  const [quest, setQuest] = useState(juliannaQuestToday())
  const [card, setCard] = useState<CardDef | null>(null)
  const [cele, setCele] = useState(false)
  const [week, setWeek] = useState('')

  useEffect(() => { currentWeek().then((w) => setWeek(w.label || w.id)).catch(() => setWeek('')) }, [])

  const stops = JULIANNA_STOPS.map((s, i) => {
    const done = quest.stops[i]?.done
    const prevDone = i === 0 || quest.stops[i - 1]?.done
    return { ...s, state: done ? 'done' as const : prevDone ? (quest.stops.findIndex((x) => !x.done) === i ? 'next' as const : 'open' as const) : 'locked' as const }
  })

  return (
    <div className="relative min-h-screen overflow-hidden" data-screen="julianna">
      <WorldScene world={ui.activeWorld} />
      <TopBar title="Julianna" stars />
      <div className="relative z-10 mx-auto w-[min(1180px,calc(100%-48px))] pb-10">
        <div className="flex items-center gap-4">
          <Mascot id={theme.mascot} size={96} cheer />
          <div>
            <h2 className="m-0 text-3xl font-bold text-white">Daily Quest Map</h2>
            <p className="text-white/90">{theme.name} · {week}</p>
          </div>
        </div>
        <QuestTrail
          stops={stops}
          chest={quest.chest ? 'done' : quest.stops.every((s) => s.done) ? 'next' : 'locked'}
          onStop={(id) => {
            const stop = JULIANNA_STOPS.find((s) => s.id === id)
            if (!stop) return
            nav('/play/' + stop.game + '?slot=' + id)
          }}
          onChest={() => {
            openJuliannaChest()
            const c = grantCard('chest')
            sfx.chest('julianna')
            setCard(c)
            setCele(true)
            setQuest(juliannaQuestToday())
          }}
        />
        {(quest.freePlay || quest.chest) && (
          <section className="mt-4 rounded-[24px] bg-white/90 p-5" data-free-play>
            <h3 className="mt-0 text-2xl font-bold">Free Play</h3>
            <div className="grid grid-cols-5 gap-3">
              {GAMES.map((g) => (
                <Link key={g.id} to={'/play/' + g.id} className="chunk bg-[#eef3ff] text-left" data-game-card={g.id}>
                  <div className="font-bold">{g.title}</div>
                  <div className="text-sm font-semibold text-slate-600">{g.blurb}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
        {!quest.freePlay && (
          <p className="mt-2 text-white">Finish the five stops to open Free Play. You can still open a game from the grown-up preview.</p>
        )}
        <div className="mt-4">
          <ChunkButton tone="ghost" onClick={() => nav('/play/unscramble')}>Practice spelling now</ChunkButton>
        </div>
      </div>
      {cele && <Celebration title="Quest chest!" mascot={theme.mascot} card={card} onClose={() => setCele(false)} />}
    </div>
  )
}
