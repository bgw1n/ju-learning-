import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { loadCvc, loadLetters, loadSightWords, type CvcFile, type LettersFile, type SightWord } from '../lib/data'
import { completeStop, finishKinderRound, GAMES, saveKinderAnswer } from '../lib/daily'
import { say, sayClipOrText } from '../lib/speech'
import { sfx } from '../lib/sfx'
import { shuffle, uid } from '../lib/uid'
import { ChunkButton } from '../components/ChunkButton'
import { addStars } from '../lib/rewards'

type Q = {
  id: string
  prompt: string
  clip?: string
  speak?: string
  visual?: string
  choices: { id: string; label: string; right?: boolean }[]
  answer: string
  build?: string
}

export function KinderPlay({ activity }: { activity: string }) {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const slot = params.get('slot') || ''
  const preview = params.get('preview') === '1'
  const [letters, setLetters] = useState<LettersFile | null>(null)
  const [cvc, setCvc] = useState<CvcFile | null>(null)
  const [sight, setSight] = useState<SightWord[]>([])
  const [ready, setReady] = useState(false)
  const [idx, setIdx] = useState(0)
  const [right, setRight] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [built, setBuilt] = useState('')
  const [done, setDone] = useState(false)
  const [go, setGo] = useState(true)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const session = useMemo(() => uid(), [])
  const meta = GAMES[activity] || GAMES.sight
  const idxRef = useRef(0)
  const rightRef = useRef(0)
  const streakRef = useRef(0)
  const bestRef = useRef(0)
  const lockRef = useRef(false)
  const builtRef = useRef('')
  idxRef.current = idx
  rightRef.current = right
  streakRef.current = streak
  bestRef.current = bestStreak

  useEffect(() => {
    Promise.all([loadLetters(), loadCvc(), loadSightWords()]).then(([l, c, s]) => {
      setLetters(l); setCvc(c); setSight(s); setReady(true)
    }).catch(() => setReady(true))
  }, [])

  const questions = useMemo(() => {
    if (!ready) return []
    return makeQuestions(activity, letters, cvc, sight)
  }, [ready, activity, letters, cvc, sight])

  const q = questions[idx]

  useEffect(() => {
    if (!q) return
    setPicked(null)
    setBuilt('')
    builtRef.current = ''
    setGo(true)
    lockRef.current = false
    const run = async () => {
      if (q.speak) await say(q.speak)
      else if (q.clip) await sayClipOrText(q.clip, q.prompt)
      else await say(q.prompt)
      await say('Go', { clip: 'prompt-go' })
      sfx.go('dorian')
    }
    run()
  }, [q])

  function choose(id: string) {
    if (!q || picked || lockRef.current) return
    lockRef.current = true
    sfx.tap('dorian')
    setPicked(id)
    const ok = id === q.answer
    if (ok) {
      rightRef.current += 1
      setRight(rightRef.current)
      streakRef.current += 1
      setStreak(streakRef.current)
      bestRef.current = Math.max(bestRef.current, streakRef.current)
      setBestStreak(bestRef.current)
    } else {
      streakRef.current = 0
      setStreak(0)
    }
    if (!preview) saveKinderAnswer(activity === 'warmup' ? 'sight' : activity, q.id, ok, { session })
    void (async () => {
      if (ok) {
        await say('Yes!', { clip: 'prompt-yes' })
        const sightWord = sight.find((w) => w.word === q.id)
        if (sightWord?.sentence && (activity === 'sight' || activity === 'warmup')) {
          await say(`{{t:${sightWord.word}-full|${sightWord.sentence}}}`)
        }
      } else {
        await say('Let’s try again.', { clip: 'prompt-try-again' })
      }
      if (idxRef.current + 1 >= questions.length) finish(rightRef.current, bestRef.current)
      else setIdx(idxRef.current + 1)
    })()
  }

  function tapLetter(ch: string) {
    if (!q?.build || picked || lockRef.current) return
    sfx.tap('dorian')
    const next = builtRef.current + ch
    builtRef.current = next
    setBuilt(next)
    sayClipOrText('sound-' + ch, ch)
    if (next.length === q.build.length) {
      lockRef.current = true
      const ok = next === q.build
      setPicked(ok ? q.answer : 'miss')
      if (ok) {
        rightRef.current += 1
        setRight(rightRef.current)
        streakRef.current += 1
        setStreak(streakRef.current)
        bestRef.current = Math.max(bestRef.current, streakRef.current)
        setBestStreak(bestRef.current)
      } else {
        streakRef.current = 0
        setStreak(0)
      }
      if (!preview) saveKinderAnswer('build', q.build, ok, { session })
      void (async () => {
        if (ok) await say('Yes!', { clip: 'prompt-yes' })
        else await say('Let’s try again.', { clip: 'prompt-try-again' })
        if (idxRef.current + 1 >= questions.length) finish(rightRef.current, bestRef.current)
        else setIdx(idxRef.current + 1)
      })()
    }
  }

  function finish(score: number, row = bestStreak) {
    setDone(true)
    if (!preview) {
      finishKinderRound(activity, score, questions.length, session, row)
      if (slot) completeStop(slot, activity, score, questions.length)
      addStars(4)
    }
    sfx.combo('dorian')
  }

  if (!ready) return <div className="calm-screen p-10 text-2xl">Loading…</div>
  if (done) {
    return (
      <div className="calm-screen flex min-h-screen flex-col items-center justify-center gap-4" data-round-done>
        <h1 className="text-4xl font-bold">Round done</h1>
        <p className="text-xl">{right} of {questions.length} on the first try</p>
        <ChunkButton tone="green" onClick={() => nav('/dorian')}>Back to the map</ChunkButton>
      </div>
    )
  }
  if (!q) return <div className="calm-screen p-10">No questions yet.</div>

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-calm-question data-activity={activity}>
      <div className="mx-auto flex w-[min(980px,100%)] items-center justify-between">
        <ChunkButton tone="ghost" data-home onClick={() => nav('/dorian')}>Home</ChunkButton>
        <div className="text-lg font-bold">{meta.title}</div>
        <ChunkButton tone="calm" onClick={() => q.speak ? say(q.speak) : q.clip ? sayClipOrText(q.clip, q.prompt) : say(q.prompt)}>Hear it again</ChunkButton>
      </div>
      <div className="mx-auto mt-8 w-[min(980px,100%)] rounded-[28px] bg-white p-8 shadow">
        <p className="text-center text-3xl font-bold">{q.prompt}</p>
        {q.visual && <div className="mt-6 whitespace-pre-line text-center text-7xl" data-visual>{q.visual}</div>}
        {go && <div className="mt-4 text-center text-2xl font-bold text-[#1f8a3c]" data-go>Go!</div>}
        {q.build ? (
          <BuildPad key={q.id + '-' + idx} word={q.build} built={built} onLetter={tapLetter} />
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {q.choices.map((c) => (
              <button
                key={c.id}
                data-choice={c.id}
                className={`chunk min-h-[92px] text-2xl ${picked === c.id ? (c.id === q.answer ? 'bg-[#3ecf6a]' : 'bg-[#f0b429]') : 'bg-[#eef3ff]'}`}
                onClick={() => choose(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function makeQuestions(activity: string, letters: LettersFile | null, cvc: CvcFile | null, sight: SightWord[]): Q[] {
  const n = 10
  if (activity === 'letters' && letters) {
    const ids = letters.start.concat(letters.extended).slice(0, 8)
    return Array.from({ length: n }).map((_, i) => {
      const id = ids[i % ids.length]
      const info = letters.letters[id]
      const pic = info.pics[0]
      const wrong = ids.filter((x) => x !== id).slice(0, 2).map((x) => letters.letters[x].pics[0])
      const choices = shuffle([{ id: pic.word, label: pic.e + ' ' + pic.word, right: true }, ...wrong.map((w) => ({ id: w.word, label: w.e + ' ' + w.word }))])
      return { id, prompt: 'Which picture starts with this sound?', clip: 'sound-' + id, visual: '👂', choices, answer: pic.word }
    })
  }
  if (activity === 'build' && cvc) {
    return cvc.words.slice(0, n).map((w) => ({
      id: w.word, prompt: 'Let’s build the word.', clip: 'word-' + w.word, visual: w.e, choices: [], answer: w.word, build: w.word,
    }))
  }
  if ((activity === 'sight' || activity === 'warmup') && sight.length) {
    const sentenceWords = sight.filter((w) => w.sentence && (w.pre || w.post))
    return Array.from({ length: n }).map((_, i) => {
      const gap = i % 2 === 1 && sentenceWords.length > 0
      const w = gap ? sentenceWords[Math.floor(i / 2) % sentenceWords.length] : sight[i % sight.length]
      const confirmed = new Set(sight.map((x) => x.word))
      const look = (w.wrong || []).filter((word) => confirmed.has(word) && word !== w.word)
      const rest = shuffle(sight.map((x) => x.word).filter((word) => word !== w.word && !look.includes(word)))
      const wrong = look.concat(rest).filter((word, idx, all) => all.indexOf(word) === idx).slice(0, 3)
      const choices = shuffle([{ id: w.word, label: w.word === 'i' ? 'I' : w.word, right: true }, ...wrong.map((word) => ({ id: word, label: word === 'i' ? 'I' : word }))])
      const speak = gap
        ? [w.pre ? `{{t:${w.word}-pre|${w.pre}}}` : '', '{{m:blank|blank}}', w.post ? `{{t:${w.word}-post|${w.post}}}` : ''].filter(Boolean).join(' ')
        : `Find the word {{g:${w.word}|${w.word}}}`
      return {
        id: w.word,
        prompt: gap ? [w.pre, '___', w.post].filter(Boolean).join(' ') : 'Find the word',
        clip: gap ? 'misc-blank' : 'sight-' + w.word,
        speak,
        visual: w.pic,
        choices,
        answer: w.word,
      }
    })
  }
  if (activity === 'graph') {
    return Array.from({ length: n }).map((_, i) => {
      const a = 2 + (i % 5)
      const b = 1 + ((i + 2) % 5)
      const leftMore = a === b ? 'same' : a > b ? 'left' : 'right'
      return {
        id: 'graph-' + i,
        prompt: 'Which row has more?',
        visual: '🍎'.repeat(a) + '\n🍏'.repeat(b),
        choices: shuffle([{ id: 'left', label: 'Top row' }, { id: 'right', label: 'Bottom row' }, { id: 'same', label: 'Same' }]),
        answer: leftMore,
      }
    })
  }
  if (activity === 'count' || activity === 'frames' || activity === 'groups' || activity === 'tens' || activity === 'hundred' || activity === 'more') {
    return Array.from({ length: n }).map((_, i) => {
      if (activity === 'frames') {
        const filled = 1 + (i % 8)
        const need = 10 - filled
        return withPrompt(numQ('10-' + filled, 'How many more make ten?', '●'.repeat(filled) + '○'.repeat(need), need, 0, 9), 'prompt-how-many-more-make-ten')
      }
      if (activity === 'groups') {
        const g = 1 + (i % 6)
        return withPrompt(numQ('g-' + g, 'How many full groups?', Array.from({ length: g }).map(() => '⬤⬤⬤⬤⬤⬤⬤⬤⬤⬤').join('  '), g, 1, 8), 'prompt-how-many-full-groups')
      }
      if (activity === 'tens') {
        const total = 10 * (1 + (i % 8))
        return withPrompt(numQ('tens-' + total, 'Count by tens. What number?', '🔟 '.repeat(total / 10), total, 10, 100), 'prompt-count-by-tens')
      }
      if (activity === 'hundred') {
        const mid = 10 + i
        return {
          ...numQ(String(mid), `${mid - 1},  __, ${mid + 1}`, '', mid, 1, 50),
          speak: `{{n:${mid - 1}|${mid - 1}}} {{m:blank|blank}} {{n:${mid + 1}|${mid + 1}}}`,
        }
      }
      if (activity === 'more') {
        const a = 3 + (i % 5), b = 1 + (i % 3)
        const left = a >= b ? a : b
        return {
          id: 'more-' + i, prompt: 'Which has more?', visual: '🍎'.repeat(a) + '   |   ' + '🍏'.repeat(b),
          choices: shuffle([{ id: 'left', label: 'Left' }, { id: 'right', label: 'Right' }, { id: 'same', label: 'Same' }]),
          answer: a === b ? 'same' : a > b ? 'left' : 'right',
        }
      }
      const count = 3 + (i % 8)
      return withPrompt(numQ(String(count), 'How many?', '⭐'.repeat(count), count, 1, 20), 'prompt-how-many')
    })
  }
  if (activity === 'add' || activity === 'take') {
    return Array.from({ length: n }).map((_, i) => {
      const a = 2 + (i % 5), b = 1 + (i % 3)
      if (activity === 'take') {
        const left = Math.max(0, a - 1)
        return {
          ...numQ('t' + a + '-1', 'How many are left?', '🎈'.repeat(a - 1) + '💨', left, 0, 10),
          speak: `{{n:${a}|${a}}} take away {{n:1|1}}`,
        }
      }
      return {
        ...numQ(a + '-' + b, a + ' plus ' + b, '🍎'.repeat(a) + ' + ' + '🍏'.repeat(b), a + b, 0, 12),
        speak: `{{n:${a}|${a}}} plus {{n:${b}|${b}}}`,
      }
    })
  }
  if (activity === 'rhyme' || activity === 'rsort') {
    const pics: Record<string, string> = { cat: '🐱', hat: '🎩', dog: '🐶', sun: '☀️', rug: '🟫', bug: '🐛', run: '🏃', map: '🗺️', cap: '🧢', pen: '🖊️', frog: '🐸', fox: '🦊' }
    const pairs = [['cat', 'hat', 'dog'], ['bug', 'rug', 'sun'], ['sun', 'run', 'pen'], ['map', 'cap', 'fox']]
    return Array.from({ length: n }).map((_, i) => {
      const p = pairs[i % pairs.length]
      const wrong = [p[2], 'frog', 'pen', 'fox', 'dog', 'sun'].filter((word, idx, all) => word !== p[0] && word !== p[1] && all.indexOf(word) === idx).slice(0, 2)
      return {
        id: p[0], prompt: 'Which picture rhymes?', clip: 'prompt-which-rhymes', visual: pics[p[0]] || '🎵',
        choices: shuffle([{ id: p[1], label: (pics[p[1]] || '') + ' ' + p[1], right: true }, ...wrong.map((word) => ({ id: word, label: (pics[word] || '') + ' ' + word }))]),
        answer: p[1],
      }
    })
  }
  if (activity === 'shapes' || activity === 'sort') {
    const shapes = [['circle', '⚪'], ['square', '⬛'], ['triangle', '🔺'], ['rectangle', '▭']]
    return Array.from({ length: n }).map((_, i) => {
      const s = shapes[i % shapes.length]
      return {
        id: s[0], prompt: activity === 'sort' ? 'Which bin matches?' : 'Tap the shape', visual: s[1],
        choices: shuffle(shapes.map((x) => ({ id: x[0], label: x[1] + ' ' + x[0], right: x[0] === s[0] }))),
        answer: s[0],
      }
    })
  }
  if (activity === 'push') {
    const items = [['door', 'push', '🚪'], ['wagon', 'pull', '🛒'], ['drawer', 'pull', '🗄️'], ['swing', 'push', '🛝']]
    return Array.from({ length: n }).map((_, i) => {
      const it = items[i % items.length]
      return { id: it[0], prompt: 'Push or pull?', clip: 'prompt-push-or-pull', visual: it[2], choices: [{ id: 'push', label: 'Push' }, { id: 'pull', label: 'Pull' }], answer: it[1] }
    })
  }
  if (activity === 'look') {
    return Array.from({ length: n }).map((_, i) => ({
      id: 'look-' + i, prompt: i % 2 ? 'Tap the big one' : 'Tap the little one', visual: i % 2 ? '🐘  🐜' : '🐜  🐘',
      choices: [{ id: 'big', label: 'Big' }, { id: 'little', label: 'Little' }],
      answer: i % 2 ? 'big' : 'little',
    }))
  }
  if (activity === 'who') {
    const stories = [
      { who: 'bear', prompt: 'The bear found a berry. Who is the story about?', visual: '🐻  🍓  🌲', choices: [['bear', '🐻 Bear'], ['berry', '🍓 Berry'], ['tree', '🌲 Tree']] },
      { who: 'frog', prompt: 'The frog sat on a log. Who is the story about?', visual: '🐸  🪵  💧', choices: [['frog', '🐸 Frog'], ['log', '🪵 Log'], ['pond', '💧 Pond']] },
      { who: 'cat', prompt: 'The cat chased a mouse. Who is the story about?', visual: '🐱  🐭  🧶', choices: [['cat', '🐱 Cat'], ['mouse', '🐭 Mouse'], ['yarn', '🧶 Yarn']] },
      { who: 'owl', prompt: 'The owl slept in a tree. Who is the story about?', visual: '🦉  🌳  🌙', choices: [['owl', '🦉 Owl'], ['tree', '🌳 Tree'], ['moon', '🌙 Moon']] },
      { who: 'dog', prompt: 'The dog buried a bone. Who is the story about?', visual: '🐶  🦴  🏡', choices: [['dog', '🐶 Dog'], ['bone', '🦴 Bone'], ['house', '🏡 House']] },
    ]
    return Array.from({ length: n }).map((_, i) => {
      const story = stories[i % stories.length]
      return {
        id: 'who-' + i, prompt: story.prompt, visual: story.visual,
        choices: shuffle(story.choices.map(([id, label]) => ({ id, label, right: id === story.who }))),
        answer: story.who,
      }
    })
  }
  if (activity === 'cal') {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const now = new Date()
    const today = now.getDay()
    const stamp = days[today].slice(0, 3) + ' ' + (now.getMonth() + 1) + '/' + now.getDate()
    return Array.from({ length: n }).map((_, i) => {
      const ask = i % 2 ? 'tomorrow' : 'yesterday'
      const ans = days[(today + (ask === 'tomorrow' ? 1 : 6)) % 7]
      const others = shuffle(days.filter((d) => d !== ans)).slice(0, 3)
      return {
        id: ask + i, prompt: 'What day is ' + ask + '?', visual: stamp,
        choices: shuffle([ans, ...others].map((d) => ({ id: d, label: d }))),
        answer: ans,
      }
    })
  }
  return Array.from({ length: n }).map((_, i) => numQ(String(i + 1), 'Tap the number', '', i + 1, 1, 10))
}

function BuildPad({ word, built, onLetter }: { word: string; built: string; onLetter: (ch: string) => void }) {
  const tiles = useMemo(() => shuffle(word.split('').concat(['s', 't', 'm']).slice(0, Math.max(4, word.length))), [word])
  const [used, setUsed] = useState<number[]>([])
  return (
    <div className="mt-8">
      <div className="mb-4 flex justify-center gap-3" data-build-slots>
        {word.split('').map((_, i) => <span key={i} className="flex h-16 w-16 items-center justify-center rounded-xl border-4 border-slate-300 text-3xl font-bold">{built[i] || ''}</span>)}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {tiles.map((ch, i) => (
          <button
            key={ch + i}
            disabled={used.includes(i)}
            className="chunk h-16 w-16 bg-[#ffe08a] text-3xl"
            data-letter={ch}
            data-tile={i}
            onClick={() => {
              if (used.includes(i)) return
              setUsed(used.concat(i))
              onLetter(ch)
            }}
          >{ch}</button>
        ))}
      </div>
    </div>
  )
}

function withPrompt(q: Q, clip: string, spoken?: number): Q {
  const speak = spoken == null ? undefined : `{{n:${spoken}|${spoken}}}`
  return { ...q, clip, speak: speak ? `${q.prompt} ${speak}` : undefined }
}

function numQ(id: string, prompt: string, visual: string, answer: number, lo: number, hi: number): Q {
  const opts = new Set<number>([answer])
  let delta = 1
  while (opts.size < 3 && delta <= Math.max(hi - lo, 3) + 4) {
    if (answer - delta >= lo) opts.add(answer - delta)
    if (opts.size < 3 && answer + delta <= hi) opts.add(answer + delta)
    delta++
  }
  let extra = lo
  while (opts.size < 3) {
    opts.add(extra)
    extra++
  }
  return {
    id, prompt, visual,
    choices: shuffle([...opts].map((n) => ({ id: String(n), label: String(n), right: n === answer }))),
    answer: String(answer),
  }
}
