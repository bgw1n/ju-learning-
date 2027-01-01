import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { currentWeek, letterColors, loadAllWeeks, type WeekFile, type WeekWord } from '../lib/data'
import { newResult, storage } from '../lib/storage'
import { dictate, say, sayWord } from '../lib/speech'
import { sfx } from '../lib/sfx'
import { shuffle, uid } from '../lib/uid'
import { ChunkButton } from '../components/ChunkButton'
import { addStars } from '../lib/rewards'
import { finishJuliannaStop } from '../lib/quest'
import { HINT_CAP, logHint, newHintGate, noteMiss, parentPinOk, type HintGate } from '../lib/hints'

function scrambledLetters(word: string, cols: (string | null)[]) {
  const base = word.split('').map((ch, i) => ({ ch, i, color: cols[i] }))
  let tiles = shuffle(base)
  for (let n = 0; n < 12 && tiles.map((t) => t.ch).join('') === word; n++) tiles = shuffle(base)
  return tiles
}

export function SpellingPlay({ game, slot }: { game: string; slot?: string }) {
  const nav = useNavigate()
  const [week, setWeek] = useState<WeekFile | null>(null)
  const [words, setWords] = useState<WeekWord[]>([])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [hintCount, setHintCount] = useState(0)
  const session = useMemo(() => uid(), [])
  const scoreRef = useRef(0)

  useEffect(() => {
    currentWeek().then(async (w) => {
      setWeek(w)
      if (game === 'review') {
        const all = await loadAllWeeks()
        const missed = pickReview(w, all, storage.getResults('julianna'))
        setWords(missed.length ? missed : w.words)
      } else setWords(w.words)
    }).catch(() => { setWeek(null); setWords([]) })
  }, [game])

  if (!week) return <div className="calm-screen p-10">Loading spelling words…</div>
  const w = words[i]
  if (!w) {
    return (
      <div className="calm-screen flex min-h-screen flex-col items-center justify-center gap-4" data-round-done>
        <h1 className="text-4xl font-bold">Nice work</h1>
        <p className="text-xl">{score} right</p>
        <ChunkButton tone="green" onClick={() => nav('/julianna')}>Back</ChunkButton>
      </div>
    )
  }

  function record(correct: boolean, typed: string, hinted = false) {
    if (!week) return
    const ok = correct && !hinted
    storage.addResult('julianna', newResult({
      session, week: week.id, subject: 'spelling', type: game, word: w.word, typed, typedAll: [typed], correct: ok, tries: 1, hinted,
    }))
    if (ok) {
      scoreRef.current += 1
      setScore(scoreRef.current)
    }
    sfx.tap('julianna')
    if (i + 1 >= words.length) {
      storage.addSticker('julianna', week.id, 'spelling:' + game, true)
      addStars(6)
      if (slot) finishJuliannaStop(slot, scoreRef.current, words.length)
      setI(i + 1)
    } else setI(i + 1)
  }

  const hearFree = game === 'listen' || game === 'test' || game === 'review'
  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-calm-question data-game={game}>
      <div className="mx-auto flex w-[min(980px,100%)] items-center justify-between">
        <ChunkButton tone="ghost" data-home onClick={() => nav('/julianna')}>Home</ChunkButton>
        <div className="font-bold">{game} · {i + 1} / {words.length}</div>
        {hearFree ? (
          <ChunkButton tone="calm" data-hear onClick={() => dictate(w.word, w.sentence)}>Hear</ChunkButton>
        ) : (
          <span className="w-[88px]" />
        )}
      </div>
      <div className="mx-auto mt-8 w-[min(980px,100%)] rounded-[28px] bg-white p-8 shadow">
        {game === 'unscramble' && <Unscramble key={i + '-' + w.word} week={week} word={w} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} onDone={record} />}
        {game === 'hangman' && <Hangman key={i + '-' + w.word} week={week} word={w} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} onDone={record} />}
        {game === 'match' && <Match key={i + '-' + w.word} week={week} word={w} index={i} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} onDone={record} />}
        {(game === 'listen' || game === 'test') && <Listen key={i + '-' + w.word} word={w} test={game === 'test'} onDone={record} />}
        {game === 'clap' && <Clap key={i + '-' + w.word} week={week} word={w} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} onDone={record} />}
        {game === 'review' && (i % 2 === 0
          ? <Unscramble key={i + '-' + w.word} week={week} word={w} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} onDone={record} freeHear />
          : <Listen key={i + '-' + w.word} word={w} onDone={record} />)}
      </div>
    </div>
  )
}

function pickReview(current: WeekFile, weeks: WeekFile[], results: { word: string; week: string; type: string; correct: boolean; ts: string }[]) {
  const earlier = weeks.filter((w) => w.id < current.id)
  const earlierIds = new Set(earlier.map((w) => w.id))
  const info: Record<string, WeekWord> = {}
  earlier.forEach((wk) => wk.words.forEach((w) => { info[w.word] = w }))
  current.words.forEach((w) => { delete info[w.word] })
  const per: Record<string, typeof results> = {}
  results.forEach((r) => {
    if (!info[r.word]) return
    if (r.type !== 'review' && !earlierIds.has(r.week)) return
    ;(per[r.word] = per[r.word] || []).push(r)
  })
  const cands: { word: string; misses: number; lastMiss: string }[] = []
  Object.keys(per).forEach((word) => {
    const recs = per[word].slice().sort((a, b) => a.ts < b.ts ? -1 : 1)
    const misses = recs.filter((r) => !r.correct)
    if (!misses.length) return
    const lastMiss = misses[misses.length - 1].ts
    const goodAfter = recs.filter((r) => r.type === 'review' && r.correct && r.ts > lastMiss).length
    if (goodAfter >= 2) return
    cands.push({ word, misses: misses.length, lastMiss })
  })
  cands.sort((a, b) => b.misses - a.misses || (a.lastMiss < b.lastMiss ? 1 : -1))
  return cands.slice(0, 6).map((c) => info[c.word]).filter(Boolean)
}

function HintBar({
  week, word, game, session, hintCount, setHintCount, gate, setGate, freeHear,
}: {
  week: WeekFile
  word: WeekWord
  game: string
  session: string
  hintCount: number
  setHintCount: (n: number) => void
  gate: HintGate
  setGate: (g: HintGate) => void
  freeHear?: boolean
}) {
  const [pin, setPin] = useState('')
  const [ask, setAsk] = useState(false)
  const open = freeHear || gate.unlocked
  return (
    <div className="mt-4 flex flex-col items-center gap-2" data-hint-bar>
      {open ? (
        <ChunkButton tone="calm" data-hear onClick={() => {
          if (!gate.used) {
            logHint({ session, week: week.id, game, word: word.word, kind: 'hint', earned: gate.unlocked, how: freeHear ? 'free' : 'earned' })
            setGate({ ...gate, used: true })
            setHintCount(hintCount + 1)
          }
          void sayWord(word.word)
        }}>Hear the word</ChunkButton>
      ) : (
        <ChunkButton tone="ghost" data-hint-locked onClick={() => setAsk(true)}>
          {hintCount >= HINT_CAP || gate.capped ? 'Ask a grown-up for a hint' : 'Hint locked'}
        </ChunkButton>
      )}
      {ask && !open && (
        <div className="flex items-center gap-2">
          <input className="rounded-lg border-2 px-2 py-1" type="password" inputMode="numeric" maxLength={8} value={pin} aria-label="Grown-up PIN" data-hint-pin onChange={(e) => setPin(e.target.value)} />
          <ChunkButton tone="blue" onClick={() => {
            if (parentPinOk(pin)) {
              logHint({ session, week: week.id, game, word: word.word, kind: 'grownup' })
              setGate({ ...gate, unlocked: true, capped: false })
              setAsk(false)
              setPin('')
            } else setPin('')
          }}>Unlock</ChunkButton>
        </div>
      )}
    </div>
  )
}

function Unscramble({ week, word, game, session, hintCount, setHintCount, onDone, freeHear }: {
  week: WeekFile; word: WeekWord; game: string; session: string; hintCount: number; setHintCount: (n: number) => void
  onDone: (ok: boolean, typed: string, hinted?: boolean) => void
  freeHear?: boolean
}) {
  const cols = letterColors(week, word)
  const tiles = useMemo(() => scrambledLetters(word.word, cols), [word.word])
  const [used, setUsed] = useState<number[]>([])
  const [gate, setGate] = useState<HintGate>(newHintGate)
  const [tries, setTries] = useState(0)
  const [msg, setMsg] = useState('Tap the letters in order.')
  const shownAt = useRef(Date.now())
  const lastAt = useRef(0)
  const prevTyped = useRef('')
  const built = used.map((i) => tiles.find((t) => t.i === i)?.ch || '').join('')

  useEffect(() => {
    setUsed([])
    setGate(newHintGate())
    setTries(0)
    setMsg('Tap the letters in order.')
    shownAt.current = Date.now()
  }, [word.word])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Backspace') { e.preventDefault(); setUsed((u) => u.slice(0, -1)); return }
      if (e.key === 'Enter') { e.preventDefault(); check(); return }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const t = tiles.find((x) => !used.includes(x.i) && x.ch === e.key.toLowerCase())
        if (t) setUsed((u) => u.concat(t.i))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function check() {
    if (built.length !== word.word.length) return
    const nextTries = tries + 1
    setTries(nextTries)
    if (built === word.word) { onDone(true, built, gate.used); return }
    const nextGate = noteMiss(gate, built, prevTyped.current, shownAt.current, lastAt.current, hintCount)
    prevTyped.current = built
    lastAt.current = Date.now()
    setGate(nextGate)
    if (nextGate.rapid) logHint({ session, week: week.id, game, word: word.word, kind: 'rapid' })
    if (nextTries >= 3) { onDone(false, built, gate.used); return }
    setUsed([])
    setMsg('Almost! Look at the colors and try again.')
  }

  return (
    <div>
      <p className="text-center text-2xl font-bold">Tap the letters to build the word.</p>
      <p className="mt-2 text-center text-lg">{word.clue}</p>
      <HintBar week={week} word={word} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} gate={gate} setGate={setGate} freeHear={freeHear} />
      <div className="mt-6 flex justify-center gap-2" data-answer>{word.word.split('').map((_, i) => <span key={i} className="flex h-14 w-12 items-center justify-center rounded-lg border-2 text-2xl lowercase" data-slot={i}>{built[i] || ''}</span>)}</div>
      <p className="mt-3 text-center font-semibold" data-unscramble-msg>{msg}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {tiles.map((t) => (
          <button key={t.i} disabled={used.includes(t.i)} className="chunk h-14 w-12 bg-[#ffe08a] text-2xl lowercase" data-letter={t.ch} data-tile={t.i} onClick={() => setUsed(used.concat(t.i))} style={{ color: t.color || undefined }}>{t.ch}</button>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <ChunkButton tone="ghost" onClick={() => setUsed(used.slice(0, -1))}>Undo</ChunkButton>
        <ChunkButton tone="green" disabled={built.length !== word.word.length} onClick={check}>Check my word</ChunkButton>
      </div>
    </div>
  )
}

function Hangman({ week, word, game, session, hintCount, setHintCount, onDone }: {
  week: WeekFile; word: WeekWord; game: string; session: string; hintCount: number; setHintCount: (n: number) => void
  onDone: (ok: boolean, typed: string, hinted?: boolean) => void
}) {
  const [got, setGot] = useState<string[]>([])
  const [miss, setMiss] = useState(0)
  const [gate, setGate] = useState<HintGate>(newHintGate)
  const shownAt = useRef(Date.now())
  const lastAt = useRef(0)
  const done = useRef(false)
  const shown = word.word.split('').map((ch) => got.includes(ch) ? ch : '_').join(' ')
  const unique = new Set(word.word.split('')).size
  useEffect(() => {
    setGot([])
    setMiss(0)
    setGate(newHintGate())
    done.current = false
    shownAt.current = Date.now()
  }, [word.word])
  useEffect(() => {
    if (done.current) return
    if (word.word.split('').every((ch) => got.includes(ch))) {
      done.current = true
      onDone(miss <= 2, got.join(''), gate.used)
    }
  }, [got])
  return (
    <div>
      <p className="text-center text-2xl font-bold">Grow the flower. Tap letters.</p>
      <p className="mt-2 text-center">{word.clue}</p>
      <HintBar week={week} word={word} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} gate={gate} setGate={setGate} />
      <p className="mt-4 text-center text-4xl tracking-[0.4em] lowercase" data-hangman-shown>{shown}</p>
      <div className="mx-auto mt-4 h-3 w-64 rounded bg-slate-200"><div className="h-3 rounded bg-[#3ecf6a]" style={{ width: Math.min(100, (got.length / unique) * 100) + '%' }} /></div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => (
          <button key={ch} disabled={got.includes(ch)} className="chunk h-10 w-10 bg-[#eef3ff] lowercase" data-letter={ch} onClick={() => {
            if (word.word.includes(ch)) setGot(got.concat(ch))
            else {
              setMiss(miss + 1)
              const next = noteMiss(gate, ch, '', shownAt.current, lastAt.current, hintCount)
              lastAt.current = Date.now()
              setGate(next)
            }
          }}>{ch}</button>
        ))}
      </div>
    </div>
  )
}

function Match({ week, word, index, game, session, hintCount, setHintCount, onDone }: {
  week: WeekFile; word: WeekWord; index: number; game: string; session: string; hintCount: number; setHintCount: (n: number) => void
  onDone: (ok: boolean, typed: string, hinted?: boolean) => void
}) {
  const clueMode = index % 2 === 0
  const options = useMemo(() => {
    if (clueMode) return shuffle([word, ...shuffle(week.words.filter((x) => x.word !== word.word)).slice(0, 2)]).map((x) => x.clue)
    const right = word.syllables.join('-')
    return shuffle([right, word.word.slice(0, 1) + '-' + word.word.slice(1), word.word.slice(0, 2) + '-' + word.word.slice(2)])
  }, [word.word, clueMode, week])
  const answer = clueMode ? word.clue : word.syllables.join('-')
  const [gate, setGate] = useState<HintGate>(newHintGate)
  return (
    <div>
      <p className="text-center text-3xl font-bold lowercase">{word.word}</p>
      <p className="mt-2 text-center">{clueMode ? 'Tap the matching clue.' : 'Tap the syllable split.'}</p>
      {clueMode && <HintBar week={week} word={word} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} gate={gate} setGate={setGate} />}
      <div className="mt-6 grid gap-3">
        {options.map((o) => <button key={o} className="chunk bg-[#eef3ff] text-xl" data-choice={o} onClick={() => onDone(o === answer, o, gate.used)}>{o}</button>)}
      </div>
    </div>
  )
}

function Listen({ word, test, onDone }: { word: WeekWord; test?: boolean; onDone: (ok: boolean, typed: string) => void }) {
  const [typed, setTyped] = useState('')
  const [tries, setTries] = useState(0)
  const [msg, setMsg] = useState('Listen, then type the word.')
  useEffect(() => {
    setTyped('')
    setTries(0)
    setMsg('Listen, then type the word.')
    void dictate(word.word, word.sentence)
  }, [word.word])
  function submit() {
    if (!typed) { setMsg('Type the word you hear, then press Check.'); return }
    const next = tries + 1
    setTries(next)
    if (typed === word.word) { onDone(next === 1, typed); return }
    if (next >= 3) { onDone(false, typed); return }
    setTyped('')
    setMsg(next === 1 ? 'Good try! Listen again.' : 'The word starts with "' + word.word[0] + '".')
    void sayWord(word.word)
  }
  return (
    <div>
      <p className="text-center text-2xl font-bold">{test ? 'Type the word you hear.' : 'Listen, then type the word.'}</p>
      <p className="mt-2 text-center" data-listen-msg>{msg}</p>
      <div className="mt-4 flex justify-center gap-3">
        <ChunkButton tone="calm" data-hear-word onClick={() => sayWord(word.word)}>Hear the word</ChunkButton>
        {word.sentence && <ChunkButton tone="ghost" onClick={() => say(word.sentence || '')}>Use it in a sentence</ChunkButton>}
      </div>
      <input
        className="mx-auto mt-6 block w-[320px] rounded-xl border-2 p-3 text-center text-3xl lowercase"
        value={typed}
        data-typebox
        autoFocus
        onChange={(e) => setTyped(e.target.value.toLowerCase().replace(/[^a-z]/g, ''))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit() } }}
      />
      <div className="mt-6 flex justify-center"><ChunkButton tone="green" onClick={submit}>Check</ChunkButton></div>
    </div>
  )
}

function Clap({ week, word, game, session, hintCount, setHintCount, onDone }: {
  week: WeekFile; word: WeekWord; game: string; session: string; hintCount: number; setHintCount: (n: number) => void
  onDone: (ok: boolean, typed: string, hinted?: boolean) => void
}) {
  const n = word.syllables.length
  const [gate, setGate] = useState<HintGate>(newHintGate)
  const shownAt = useRef(Date.now())
  const lastAt = useRef(0)
  return (
    <div>
      <p className="text-center text-2xl font-bold">How many beats?</p>
      <p className="mt-2 text-center text-3xl lowercase">{word.word}</p>
      <HintBar week={week} word={word} game={game} session={session} hintCount={hintCount} setHintCount={setHintCount} gate={gate} setGate={setGate} />
      <div className="mt-6 flex justify-center gap-3">
        {[1, 2, 3, 4, 5].map((k) => <button key={k} className="chunk h-16 w-16 bg-[#ffe08a] text-2xl" data-beats={k} onClick={() => {
          if (k === n) onDone(true, String(k), gate.used)
          else {
            const next = noteMiss(gate, String(k), '', shownAt.current, lastAt.current, hintCount)
            lastAt.current = Date.now()
            setGate(next)
          }
        }}>{k}</button>)}
      </div>
    </div>
  )
}
