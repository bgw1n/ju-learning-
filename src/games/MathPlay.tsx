import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addSubFacts, multiplyFacts, pickFact, type Fact } from '../lib/multiply'
import { storage } from '../lib/storage'
import { uid } from '../lib/uid'
import { ChunkButton } from '../components/ChunkButton'
import { addStars } from '../lib/rewards'
import { finishJuliannaStop } from '../lib/quest'
import { sfx } from '../lib/sfx'

export function MathPlay({ mode, slot }: { mode: 'flash' | 'multiply'; slot?: string }) {
  const nav = useNavigate()
  const pool = useMemo(() => mode === 'multiply' ? multiplyFacts([2, 5, 10]) : addSubFacts(), [mode])
  const [fact, setFact] = useState<Fact>(() => pickFact(pool))
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState(0)
  const [left, setLeft] = useState(60)
  const [misses, setMisses] = useState<Record<string, number>>({})
  const [done, setDone] = useState(false)
  const scoreRef = useRef(0)
  const missesRef = useRef<Record<string, number>>({})
  const typedRef = useRef('')
  const factRef = useRef(fact)
  factRef.current = fact

  useEffect(() => {
    if (done) return
    const t = setInterval(() => setLeft((n) => n - 1), 1000)
    return () => clearInterval(t)
  }, [done])

  useEffect(() => {
    if (left <= 0 && !done) {
      setDone(true)
      const finalScore = scoreRef.current
      const finalMisses = missesRef.current
      storage.addMathRound({ id: uid(), ts: new Date().toISOString(), score: finalScore, misses: finalMisses, mode: mode === 'multiply' ? 'multiply' : 'flash' })
      addStars(6)
      if (slot) finishJuliannaStop(slot, finalScore, finalScore + Object.values(finalMisses).reduce((a, b) => a + b, 0))
    }
  }, [left, done, mode, slot])

  function press(k: string) {
    if (done) return
    sfx.tap('julianna')
    if (k === 'back') {
      typedRef.current = typedRef.current.slice(0, -1)
      setTyped(typedRef.current)
      return
    }
    const next = typedRef.current + k
    typedRef.current = next
    setTyped(next)
    const current = factRef.current
    if (Number(next) === current.answer) {
      scoreRef.current += 1
      setScore(scoreRef.current)
      const nxt = pickFact(pool, current.key)
      factRef.current = nxt
      setFact(nxt)
      typedRef.current = ''
      setTyped('')
      sfx.combo('julianna')
    } else if (next.length >= String(current.answer).length) {
      missesRef.current = { ...missesRef.current, [current.key]: (missesRef.current[current.key] || 0) + 1 }
      setMisses(missesRef.current)
      typedRef.current = ''
      setTyped('')
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); press(e.key) }
      else if (e.key === 'Backspace') { e.preventDefault(); press('back') }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (done) {
    return (
      <div className="calm-screen flex min-h-screen flex-col items-center justify-center gap-3" data-round-done data-math-mode={mode}>
        <h1 className="text-4xl font-bold">Time!</h1>
        <p className="text-2xl">You got {score}</p>
        <ChunkButton tone="green" onClick={() => nav('/julianna')}>Back</ChunkButton>
      </div>
    )
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-calm-question data-math-mode={mode}>
      <div className="mx-auto flex w-[min(720px,100%)] items-center justify-between">
        <ChunkButton tone="ghost" data-home onClick={() => nav('/julianna')}>Home</ChunkButton>
        <div className="text-xl font-bold" data-flash-score>{score}</div>
        <div className="text-xl font-bold" data-flash-time>{left}s</div>
      </div>
      <div className="mx-auto mt-10 w-[min(720px,100%)] rounded-[28px] bg-white p-8 text-center shadow">
        <p className="text-6xl font-bold" data-fact={fact.key}>{fact.a} {fact.op} {fact.b}</p>
        <p className="mt-4 text-4xl" data-typed>{typed || ' '}</p>
        <div className="mx-auto mt-6 grid w-[280px] grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0'].map((k) => (
            <button key={k} className="chunk bg-[#eef3ff] py-3 text-2xl" data-pad={k} onClick={() => press(k)}>{k === 'back' ? '⌫' : k}</button>
          ))}
        </div>
        {mode === 'multiply' && <p className="mt-4 text-sm">Tables: 2s, 5s, and 10s</p>}
      </div>
    </div>
  )
}
