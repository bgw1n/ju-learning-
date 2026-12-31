import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TopBar } from '../components/TopBar'
import { WorldScene } from '../worlds/WorldScene'
import { loadUiState } from '../lib/rewards'
import { worldById } from '../worlds/worlds'
import { JULIANNA_STOPS, juliannaQuestToday, openJuliannaChest } from '../lib/quest'
import { QuestTrail } from '../components/QuestTrail'
import { Celebration } from '../components/Celebration'
import { grantCard, type CardDef } from '../lib/rewards'
import { sfx } from '../lib/sfx'
import { say } from '../lib/speech'
import { currentWeek } from '../lib/data'
import { ChunkButton } from '../components/ChunkButton'
import { MapHero } from '../components/MapHero'
import { BottomDock } from '../components/BottomDock'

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
  const [shelf, setShelf] = useState(false)

  useEffect(() => {
    currentWeek().then((w) => setWeek(w.label || w.id)).catch(() => setWeek(''))
    say('Hi Julianna! Let’s play today’s quest.', { clip: 'prompt-julianna-hello' })
  }, [])

  const stops = JULIANNA_STOPS.map((s, i) => {
    const done = quest.stops[i]?.done
    const prevDone = i === 0 || quest.stops[i - 1]?.done
    return { ...s, state: done ? 'done' as const : prevDone ? (quest.stops.findIndex((x) => !x.done) === i ? 'next' as const : 'open' as const) : 'locked' as const }
  })
  const free = !!(quest.freePlay || quest.chest)

  return (
    <div className="relative flex h-screen flex-col overflow-hidden" data-screen="julianna">
      <WorldScene world={ui.activeWorld} />
      <TopBar title="Julianna" stars />
      <div className="relative z-10 mx-auto flex min-h-0 w-[min(1180px,calc(100%-32px))] flex-1 flex-col pb-[108px]">
        <MapHero
          mascot={theme.mascot}
          name={theme.mascotName}
          title="Daily Quest Map"
          line={`${theme.name} · ${week || 'This week'} · Stars for every stop`}
        />
        <QuestTrail
          world={ui.activeWorld}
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
        {shelf && free && (
          <section className="mb-4 rounded-[24px] bg-white/92 p-5" data-free-play>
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
      </div>
      <BottomDock>
        <ChunkButton tone="gold" onClick={() => nav('/play/unscramble')}>Practice spelling now</ChunkButton>
        <ChunkButton tone={free ? 'green' : 'ghost'} disabled={!free} onClick={() => free && setShelf((v) => !v)}>
          {free ? 'Free Play' : 'Finish 5 stops for Free Play'}
        </ChunkButton>
      </BottomDock>
      {cele && <Celebration title="Quest chest!" mascot={theme.mascot} card={card} onClose={() => setCele(false)} />}
    </div>
  )
}
