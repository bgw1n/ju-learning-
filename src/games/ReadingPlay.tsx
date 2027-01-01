import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadPassages, type Passage } from '../lib/data'
import { storage } from '../lib/storage'
import { uid } from '../lib/uid'
import { ChunkButton } from '../components/ChunkButton'
import { addStars } from '../lib/rewards'
import { finishJuliannaStop } from '../lib/quest'

export function ReadingPlay({ slot }: { slot?: string }) {
  const nav = useNavigate()
  const [passages, setPassages] = useState<Passage[]>([])
  const [p, setP] = useState<Passage | null>(null)
  const [phase, setPhase] = useState<'pick' | 'ready' | 'count' | 'flash' | 'read' | 'quiz' | 'done'>('pick')
  const [count, setCount] = useState(3)
  const [wi, setWi] = useState(0)
  const [wpm, setWpm] = useState(60)
  const [qi, setQi] = useState(0)
  const [comp, setComp] = useState(0)
  const [misses, setMisses] = useState<string[]>([])
  const [seconds, setSeconds] = useState(60)
  const words = (p?.text || '').split(/\s+/).filter(Boolean)

  useEffect(() => { loadPassages().then((d) => { setPassages(d.passages); setWpm(storage.getReading().flashWpm) }).catch(() => setPassages([])) }, [])

  useEffect(() => {
    if (phase !== 'count') return
    if (count <= 0) { setPhase('flash'); return }
    const t = setTimeout(() => setCount(count - 1), 700)
    return () => clearTimeout(t)
  }, [phase, count])

  useEffect(() => {
    if (phase !== 'flash') return
    if (wi >= words.length) { setPhase('read'); setSeconds(60); return }
    const extra = /[,.]$/.test(words[wi]) || words[wi].length > 8 ? 180 : 0
    const t = setTimeout(() => setWi(wi + 1), Math.max(180, 60000 / wpm) + extra)
    return () => clearTimeout(t)
  }, [phase, wi, wpm, words])

  useEffect(() => {
    if (phase !== 'read') return
    if (seconds <= 0) { setPhase('quiz'); return }
    const t = setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, seconds])

  function finishQuiz() {
    if (!p) return
    const reading = storage.getReading()
    const wordsRead = words.length
    const missN = misses.length
    const accuracy = wordsRead ? Math.round(((wordsRead - missN) / wordsRead) * 100) : 100
    reading.rounds.push({
      id: uid(), ts: new Date().toISOString(), passageId: p.id, passageTitle: p.title,
      wpm, accuracy, wordsRead, misses: missN, seconds: Math.max(1, 60 - seconds), early: seconds > 0, missWords: misses,
      compCorrect: comp, compTotal: p.questions.length,
    })
    reading.flashWpm = wpm
    storage.setReading(reading)
    addStars(6)
    if (slot) finishJuliannaStop(slot, comp, p.questions.length)
    setPhase('done')
  }

  if (phase === 'done') {
    return (
      <div className="calm-screen flex min-h-screen flex-col items-center justify-center gap-3" data-round-done>
        <h1 className="text-4xl font-bold">Reading round done</h1>
        <ChunkButton tone="green" onClick={() => nav('/julianna')}>Back</ChunkButton>
      </div>
    )
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-calm-question data-game="reading">
      <div className="mx-auto flex w-[min(980px,100%)] justify-between">
        <ChunkButton tone="ghost" data-home onClick={() => nav('/julianna')}>Home</ChunkButton>
        <div className="font-bold">Reading Speed</div>
        <div className="font-bold" data-read-time>{phase === 'read' ? seconds + 's' : ''}</div>
      </div>
      <div className="mx-auto mt-8 w-[min(980px,100%)] rounded-[28px] bg-white p-8 shadow">
        {phase === 'pick' && (
          <div className="grid grid-cols-2 gap-4">
            {passages.map((x) => (
              <button key={x.id} className="chunk bg-[#eef3ff] p-4 text-left" data-passage={x.id} onClick={() => { setP(x); setPhase('ready') }}>
                <div className="text-3xl">{x.emoji}</div>
                <div className="text-xl font-bold">{x.title}</div>
                <div>{x.blurb}</div>
              </button>
            ))}
          </div>
        )}
        {phase === 'ready' && p && (
          <div className="text-center">
            <h2 className="text-3xl font-bold">{p.title}</h2>
            <label className="mt-4 block">Flash speed: {wpm}
              <input type="range" min={40} max={200} step={5} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} className="ml-3" />
            </label>
            <ChunkButton tone="green" className="mt-6" data-ready onClick={() => { setCount(3); setWi(0); setMisses([]); setComp(0); setQi(0); setPhase('count') }}>Ready</ChunkButton>
          </div>
        )}
        {phase === 'count' && <div className="text-center text-7xl font-bold" data-countdown>{count || 'Go!'}</div>}
        {phase === 'flash' && <div className="text-center text-6xl font-bold" data-flash-word>{words[wi]}</div>}
        {phase === 'read' && p && (
          <div>
            <p className="text-xl leading-8" data-read-passage>
              {words.map((word, idx) => {
                const clean = word.toLowerCase().replace(/[^a-z']/g, '')
                const missed = misses.includes(clean)
                return (
                  <button key={idx} type="button" className={`mr-1 rounded px-0.5 ${missed ? 'bg-[#f0b429]' : ''}`} data-read-word={clean} onClick={() => {
                    setMisses((cur) => cur.includes(clean) ? cur.filter((x) => x !== clean) : cur.concat(clean))
                  }}>{word}</button>
                )
              })}
            </p>
            <p className="mt-3 text-sm font-semibold">Tap a word a grown-up hears missed. Tap again to undo.</p>
            <ChunkButton tone="green" className="mt-6" onClick={() => setPhase('quiz')}>Answer questions</ChunkButton>
          </div>
        )}
        {phase === 'quiz' && p && (
          <div>
            <p className="text-2xl font-bold">{p.questions[qi].prompt}</p>
            <div className="mt-4 grid gap-3">
              {p.questions[qi].choices.map((c, i) => (
                <button key={c} className="chunk bg-[#eef3ff] text-left" onClick={() => {
                  if (i === p.questions[qi].answer) setComp(comp + 1)
                  if (qi + 1 >= p.questions.length) finishQuiz()
                  else setQi(qi + 1)
                }}>{c}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
