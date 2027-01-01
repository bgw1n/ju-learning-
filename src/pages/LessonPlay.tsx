import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { loadLesson, type LessonFile } from '../lib/data'
import { storage } from '../lib/storage'
import { say } from '../lib/speech'
import { ChunkButton } from '../components/ChunkButton'
import { StockMarket } from '../games/StockMarket'
import { addStars } from '../lib/rewards'

export function LessonPlay() {
  const { n } = useParams()
  const nav = useNavigate()
  const id = Number(n)
  const [lesson, setLesson] = useState<LessonFile | null>(null)
  const [i, setI] = useState(0)
  const [why, setWhy] = useState('')
  const [talk, setTalk] = useState(false)

  useEffect(() => { loadLesson(id).then(setLesson).catch(() => setLesson(null)) }, [id])
  const screen = lesson?.screens[i]

  useEffect(() => {
    const run = async () => {
      if (i === 0 && lesson) await say('Lesson start', { clip: 'prompt-lesson-start' })
      if (screen?.text) await say(screen.text)
      if (screen?.prompt) await say(screen.prompt)
    }
    run()
  }, [screen, i, lesson])

  if (!lesson) return <div className="calm-screen p-10">Loading lesson…</div>
  if (lesson.market && i >= lesson.screens.length && !talk) {
    return <StockMarket onDone={() => setTalk(true)} />
  }
  if (talk || i >= lesson.screens.length) {
    return (
      <div className="calm-screen min-h-screen p-10" data-lesson-talk>
        <h1 className="text-3xl font-bold">Grown-up talk</h1>
        <ul>{lesson.talk.map((t) => <li key={t.q} className="mt-2 text-lg">{t.q}</li>)}</ul>
        <ChunkButton tone="green" className="mt-6" data-finish-lesson onClick={() => {
          const s = storage.getLessons()
          s.complete[String(id)] = new Date().toISOString()
          storage.setLessons(s)
          storage.addSticker('family', 'money', 'family:lesson-' + id, true)
          addStars(5)
          say('We finished', { clip: 'prompt-we-finished' })
          nav('/family')
        }}>We finished!</ChunkButton>
      </div>
    )
  }

  return (
    <div className="calm-screen min-h-screen px-8 py-6" data-lesson={id} data-screen-index={i}>
      <div className="mx-auto flex w-[min(900px,100%)] justify-between">
        <ChunkButton tone="ghost" data-home onClick={() => nav('/family')}>Family home</ChunkButton>
        <div className="font-bold">Lesson {id}: {lesson.title}</div>
        <ChunkButton tone="calm" onClick={() => say(screen?.text || screen?.prompt || '')}>Hear it again</ChunkButton>
      </div>
      <div className="mx-auto mt-8 w-[min(900px,100%)] rounded-[28px] bg-white p-8 shadow">
        {screen?.title && <h2 className="text-3xl font-bold">{screen.title}</h2>}
        {screen?.text && <p className="text-2xl leading-9">{screen.text}</p>}
        {screen?.prompt && <p className="text-2xl font-bold">{screen.prompt}</p>}
        {screen?.art?.alt && <p className="mt-3 text-lg text-slate-600">{screen.art.alt}</p>}
        {screen?.kind === 'ask' && screen.options && (
          <div className="mt-6 grid gap-3">
            {screen.options.map((o) => (
              <button key={o.label} className="chunk bg-[#eef3ff] text-left text-xl" data-ask={o.label} onClick={() => { setWhy(o.why); say(o.why) }}>{o.label}</button>
            ))}
          </div>
        )}
        {why && <p className="mt-4 text-lg" data-why>{why}</p>}
        <div className="mt-6 flex gap-3">
          <ChunkButton tone="ghost" disabled={i === 0} onClick={() => { setI(i - 1); setWhy('') }}>Back</ChunkButton>
          <ChunkButton tone="green" data-next onClick={() => { setI(i + 1); setWhy('') }}>Next</ChunkButton>
        </div>
      </div>
    </div>
  )
}
