import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { currentWeek, letterColors, type WeekFile, type WeekWord } from '../lib/data'
import { newResult, storage } from '../lib/storage'
import { say } from '../lib/speech'
import { sfx } from '../lib/sfx'
import { shuffle, uid } from '../lib/uid'
import { ChunkButton } from '../components/ChunkButton'
import { addStars } from '../lib/rewards'
import { finishJuliannaStop } from '../lib/quest'

export function SpellingPlay({ game, slot }: { game: string; slot?: string }) {
  const nav = useNavigate()
  const [week, setWeek] = useState<WeekFile | null>(null)
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const session = useMemo(() => uid(), [])

  useEffect(() => { currentWeek().then(setWeek).catch(() => setWeek(null)) }, [])

  if (!week) return <div className="calm-screen p-10">Loading spelling words…</div>
  const words = week.words
  const w = words[i]
  if (!w) {
    return (
      <div className="calm-screen flex min-h-screen flex-col items-center justify-center gap-4" data-round-done>
        <h1 className="text-4xl font-bold">Nice work</h1>
        <ChunkButton tone="green" onClick={() => nav('/julianna')}>Back</ChunkButton>
      </div>
    )
  }

  function record(correct: boolean, typed: string) {
    if (!week) return
    storage.addResult('julianna', newResult({
      session, week: week.id, subject: 'spelling', type: game, word: w.word, typed, typedAll: [typed], correct, tries: 1,
    }))
    if (correct) setScore((n) => n + 1)
    sfx.tap('julianna')
    if (i + 1 >= words.length) {
      storage.addSticker('julianna', week.id, 'spelling:' + game, true)
      addStars(6)
      if (slot) finishJuliannaStop(slot, correct ? score + 1 : score, words.length)
      setI(i + 1)
    } else setI(i + 1)
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-calm-question data-game={game}>
      <div className="mx-auto flex w-[min(980px,100%)] items-center justify-between">
        <ChunkButton tone="ghost" onClick={() => nav('/julianna')}>Home</ChunkButton>
        <div className="font-bold">{game} · {i + 1} / {words.length}</div>
        <ChunkButton tone="calm" onClick={() => say(w.sentence || w.word)}>Hear</ChunkButton>
      </div>
      <div className="mx-auto mt-8 w-[min(980px,100%)] rounded-[28px] bg-white p-8 shadow">
        {game === 'unscramble' && <Unscramble week={week} word={w} onDone={record} />}
        {game === 'hangman' && <Hangman word={w} onDone={record} />}
        {game === 'match' && <Match week={week} word={w} index={i} onDone={record} />}
        {(game === 'listen' || game === 'test') && <Listen word={w} test={game === 'test'} onDone={record} />}
        {game === 'clap' && <Clap word={w} onDone={record} />}
        {game === 'review' && <Listen word={w} onDone={record} />}
      </div>
    </div>
  )
}

function Unscramble({ week, word, onDone }: { week: WeekFile; word: WeekWord; onDone: (ok: boolean, typed: string) => void }) {
  const cols = letterColors(week, word)
  const tiles = useMemo(() => shuffle(word.word.split('').map((ch, i) => ({ ch, i, color: cols[i] }))), [word.word])
  const [used, setUsed] = useState<number[]>([])
  const built = used.map((i) => tiles.find((t) => t.i === i)?.ch || '').join('')
  return (
    <div>
      <p className="text-center text-2xl font-bold">Tap the letters to build the word.</p>
      <p className="mt-2 text-center text-lg">{word.clue}</p>
      <div className="mt-6 flex justify-center gap-2" data-answer>{word.word.split('').map((_, i) => <span key={i} className="flex h-14 w-12 items-center justify-center rounded-lg border-2 text-2xl lowercase">{built[i] || ''}</span>)}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {tiles.map((t) => (
          <button key={t.i} disabled={used.includes(t.i)} className="chunk h-14 w-12 bg-[#ffe08a] text-2xl lowercase" data-letter={t.ch} onClick={() => setUsed(used.concat(t.i))} style={{ color: t.color || undefined }}>{t.ch}</button>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-3">
        <ChunkButton tone="ghost" onClick={() => setUsed(used.slice(0, -1))}>Undo</ChunkButton>
        <ChunkButton tone="green" disabled={built.length !== word.word.length} onClick={() => onDone(built === word.word, built)}>Check my word</ChunkButton>
      </div>
    </div>
  )
}

function Hangman({ word, onDone }: { word: WeekWord; onDone: (ok: boolean, typed: string) => void }) {
  const [got, setGot] = useState<string[]>([])
  const [miss, setMiss] = useState(0)
  const shown = word.word.split('').map((ch) => got.includes(ch) ? ch : '_').join(' ')
  useEffect(() => {
    if (word.word.split('').every((ch) => got.includes(ch))) onDone(miss <= 2, got.join(''))
  }, [got])
  return (
    <div>
      <p className="text-center text-2xl font-bold">Grow the flower. Tap letters.</p>
      <p className="mt-4 text-center text-4xl tracking-[0.4em] lowercase">{shown}</p>
      <div className="mx-auto mt-4 h-3 w-64 rounded bg-slate-200"><div className="h-3 rounded bg-[#3ecf6a]" style={{ width: Math.min(100, (got.length / word.word.length) * 100) + '%' }} /></div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => (
          <button key={ch} disabled={got.includes(ch)} className="chunk h-10 w-10 bg-[#eef3ff] lowercase" onClick={() => {
            if (word.word.includes(ch)) setGot(got.concat(ch))
            else setMiss(miss + 1)
          }}>{ch}</button>
        ))}
      </div>
    </div>
  )
}

function Match({ week, word, index, onDone }: { week: WeekFile; word: WeekWord; index: number; onDone: (ok: boolean, typed: string) => void }) {
  const clueMode = index % 2 === 0
  const options = useMemo(() => {
    if (clueMode) return shuffle([word, ...shuffle(week.words.filter((x) => x.word !== word.word)).slice(0, 2)]).map((x) => x.clue)
    const right = word.syllables.join('-')
    return shuffle([right, word.word.slice(0, 1) + '-' + word.word.slice(1), word.word.slice(0, 2) + '-' + word.word.slice(2)])
  }, [word.word])
  const answer = clueMode ? word.clue : word.syllables.join('-')
  return (
    <div>
      <p className="text-center text-3xl font-bold lowercase">{word.word}</p>
      <p className="mt-2 text-center">{clueMode ? 'Tap the matching clue.' : 'Tap the syllable split.'}</p>
      <div className="mt-6 grid gap-3">
        {options.map((o) => <button key={o} className="chunk bg-[#eef3ff] text-xl" data-choice={o} onClick={() => onDone(o === answer, o)}>{o}</button>)}
      </div>
    </div>
  )
}

function Listen({ word, test, onDone }: { word: WeekWord; test?: boolean; onDone: (ok: boolean, typed: string) => void }) {
  const [typed, setTyped] = useState('')
  useEffect(() => { say((word.sentence ? word.word + '. ' + word.sentence + '. ' : '') + word.word) }, [word.word])
  return (
    <div>
      <p className="text-center text-2xl font-bold">{test ? 'Type the word you hear.' : 'Listen, then type the word.'}</p>
      <input className="mx-auto mt-6 block w-[320px] rounded-xl border-2 p-3 text-center text-3xl lowercase" value={typed} data-typebox onChange={(e) => setTyped(e.target.value.toLowerCase().replace(/[^a-z]/g, ''))} />
      <div className="mt-6 flex justify-center"><ChunkButton tone="green" onClick={() => onDone(typed === word.word, typed)}>Check</ChunkButton></div>
    </div>
  )
}

function Clap({ word, onDone }: { word: WeekWord; onDone: (ok: boolean, typed: string) => void }) {
  const n = word.syllables.length
  return (
    <div>
      <p className="text-center text-2xl font-bold">How many beats?</p>
      <p className="mt-2 text-center text-3xl lowercase">{word.word}</p>
      <div className="mt-6 flex justify-center gap-3">
        {[1, 2, 3, 4, 5].map((k) => <button key={k} className="chunk h-16 w-16 bg-[#ffe08a] text-2xl" onClick={() => onDone(k === n, String(k))}>{k}</button>)}
      </div>
    </div>
  )
}
