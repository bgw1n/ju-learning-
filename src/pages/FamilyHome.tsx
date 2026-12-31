import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TopBar } from '../components/TopBar'
import { WorldScene } from '../worlds/WorldScene'
import { loadUiState } from '../lib/rewards'
import { loadLessonsIndex } from '../lib/data'
import { storage } from '../lib/storage'

export function FamilyHome() {
  const ui = loadUiState()
  const [lessons, setLessons] = useState<{ id: number; unit: number; unitTitle: string; title: string; icon?: string; status: string }[]>([])
  const state = storage.getLessons()

  useEffect(() => { loadLessonsIndex().then(setLessons).catch(() => setLessons([])) }, [])

  function open(id: number) {
    if (state.override[String(id)] === 'locked') return false
    if (state.override[String(id)] === 'open') return true
    if (id === 1) return true
    return !!state.complete[String(id - 1)]
  }

  return (
    <div className="relative min-h-screen overflow-hidden" data-screen="family">
      <WorldScene world={ui.activeWorld} />
      <TopBar title="Family Money" stars />
      <div className="relative z-10 mx-auto w-[min(1100px,calc(100%-48px))] pb-12">
        <h2 className="text-3xl font-bold text-white">Money & Economics · 16 lessons</h2>
        <div className="mt-6 grid grid-cols-4 gap-4">
          {lessons.map((l) => {
            const unlocked = open(l.id)
            const done = !!state.complete[String(l.id)]
            return unlocked ? (
              <Link key={l.id} to={'/lesson/' + l.id} className="chunk min-h-[120px] bg-white/95 text-left" data-lesson={l.id} data-state={done ? 'done' : 'open'}>
                <div className="text-2xl">{l.icon || '💡'}</div>
                <div className="font-bold">Lesson {l.id}</div>
                <div>{l.title}</div>
              </Link>
            ) : (
              <div key={l.id} className="rounded-[18px] bg-white/50 p-4" data-lesson={l.id} data-state="locked">
                <div>🔒 Lesson {l.id}</div>
                <div>{l.title}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
