import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { dorianGrid, juliannaGrid, skillStatus, workNext, type SkillGrid } from '../lib/skills'
import { exportAll, importAll, setRole, storage } from '../lib/storage'
import { listWeeks } from '../lib/data'
import { packZip, unpackZip } from '../lib/zip'
import { dorianStreak, markGiven, tokenTotals } from '../lib/daily'
import { ChunkButton } from '../components/ChunkButton'
import { loadLessonsIndex } from '../lib/data'
import { loadUiState, saveUiState } from '../lib/rewards'
import { dateKey } from '../lib/uid'

type Profile = 'julianna' | 'dorian' | 'family'
const TILES = [
  { id: 'today', name: 'Today', icon: '☀', color: '#ffe08a' },
  { id: 'week', name: 'This week', icon: '📅', color: '#c9e7ff' },
  { id: 'skills', name: 'Skills grid', icon: '▦', color: '#d7f5d0' },
  { id: 'fixit', name: 'Fix-it list', icon: '🔧', color: '#ffd6c2' },
  { id: 'tokens', name: 'Tokens', icon: '🪙', color: '#ffe9a0' },
  { id: 'words', name: 'Words & games', icon: '📚', color: '#e4d7ff' },
  { id: 'money', name: 'Money lessons', icon: '💡', color: '#d4f3ee' },
  { id: 'reports', name: 'Reports & print', icon: '🖨', color: '#f3e6d4' },
  { id: 'settings', name: 'Settings', icon: '⚙', color: '#e6ebf2' },
]
const NAMES: Record<Profile, string> = { julianna: 'Julianna', dorian: 'Dorian', family: 'Family' }
const BADGE: Record<Profile, string> = { julianna: '★', dorian: '☀', family: '◆' }

export function ParentHome() {
  const nav = useNavigate()
  const [profile, setProfile] = useState<Profile>('julianna')
  const [tile, setTile] = useState<string | null>(null)
  const [grid, setGrid] = useState<SkillGrid | null>(null)
  const [msg, setMsg] = useState('')
  const [lessonsDone, setLessonsDone] = useState(0)

  useEffect(() => {
    if (profile === 'dorian') dorianGrid().then(setGrid)
    else if (profile === 'julianna') setGrid(juliannaGrid())
    else setGrid(null)
    setLessonsDone(Object.keys(storage.getLessons().complete).length)
  }, [profile, tile])

  const next = useMemo(() => grid ? workNext(grid) : [], [grid])
  const tokens = tokenTotals()
  const summaries = tileSummaries(profile, grid, tokens, lessonsDone)

  async function saveBackup() {
    const data = await exportAll({ recordings: true })
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'family-learning-progress-' + new Date().toISOString().slice(0, 10) + '.json'
    a.click()
    storage.setLastBackup()
    setMsg('Backup saved.')
  }

  async function loadFile(file: File) {
    let text = ''
    if (file.name.endsWith('.zip')) text = await unpackZip(await file.arrayBuffer())
    else text = await file.text()
    const data = JSON.parse(text)
    await importAll(data)
    setMsg('Backup loaded.')
    if (profile === 'dorian') setGrid(await dorianGrid())
    else if (profile === 'julianna') setGrid(juliannaGrid())
  }

  return (
    <div className="min-h-screen bg-[#eef2f7] px-8 py-6" data-screen="parent">
      <div className="mx-auto w-[min(1280px,100%)]">
        <div className="flex items-center justify-between">
          <h1 className="m-0 text-3xl font-bold">Grown-Up Dashboard</h1>
          <ChunkButton tone="ghost" data-logout onClick={() => { setRole(null); nav('/') }}>Log out</ChunkButton>
        </div>
        <div className="mt-4 flex gap-2">
          {(['julianna', 'dorian', 'family'] as Profile[]).map((p) => (
            <button
              key={p}
              data-profile-switch={p}
              className={`chunk flex items-center gap-2 ${profile === p ? 'bg-[#4aa3ff] text-white' : 'bg-white'}`}
              onClick={() => { setProfile(p); setTile(null) }}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 text-sm">{BADGE[p]}</span>
              {NAMES[p]}
            </button>
          ))}
        </div>

        {!tile && (
          <>
            <section className="mt-6 rounded-2xl bg-white p-5 shadow" data-action-center>
              <h2 className="mt-0 text-2xl font-bold">What to Work On Next</h2>
              {profile === 'family' && <p>Family lessons finished: {lessonsDone} of 16.</p>}
              {profile !== 'family' && next.length === 0 && (
                <div className="flex items-center gap-3">
                  <span className="status-pill green">Green</span>
                  <p className="m-0">Nothing urgent. Keep the daily map going.</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {next.map((c) => (
                  <div key={c.skill} className="rounded-xl border p-4" data-action-card={c.skill}>
                    <div className="flex items-center gap-2">
                      <span className={`status-pill ${c.tone === 'red' ? 'red' : 'amber'}`}>{c.tone === 'red' ? 'Red' : 'Amber'}</span>
                      <div className="font-bold">{c.name}</div>
                    </div>
                    <p className="mt-2 mb-0 text-sm text-slate-600">
                      {c.item ? `Missed “${c.item}” ${c.misses || 1} time${(c.misses || 1) === 1 ? '' : 's'} recently.` : 'This skill needs another look.'}
                    </p>
                    <ChunkButton tone="green" className="mt-3" data-fixit-launch={c.activity} onClick={() => {
                      if (profile === 'dorian') nav('/kinder/' + (c.activity || 'sight') + '?preview=1')
                      else nav('/play/' + (c.activity === 'reading' ? 'reading' : c.activity === 'math' || c.activity === 'multiply' ? 'multiply' : 'review'))
                    }}>Launch Fix-it</ChunkButton>
                  </div>
                ))}
              </div>
            </section>
            <div className="mt-6 grid grid-cols-3 gap-4" data-tile-grid>
              {TILES.map((t) => (
                <button key={t.id} className="chunk min-h-[118px] bg-white text-left" data-tile={t.id} onClick={() => setTile(t.id)}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-lg" style={{ background: t.color }}>{t.icon}</span>
                    <div className="text-xl font-bold">{t.name}</div>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-600">{summaries[t.id as keyof typeof summaries]}</div>
                </button>
              ))}
            </div>
          </>
        )}

        {tile && (
          <section className="mt-6 rounded-2xl bg-white p-5 shadow" data-open-tile={tile}>
            <ChunkButton tone="ghost" onClick={() => setTile(null)}>Back</ChunkButton>
            {tile === 'skills' && grid && <SkillsView grid={grid} />}
            {tile === 'tokens' && (
              <div className="mt-4" data-token-ledger>
                {profile === 'dorian' ? (
                  <>
                    <p data-token-pending={tokens.pending}>{tokens.pending} to hand out. Given {tokens.given} of {tokens.goal}. Earned {tokens.earned}.</p>
                    <ChunkButton tone="green" data-mark-given onClick={() => { markGiven(); setMsg('Marked as given.') }}>Mark as given</ChunkButton>
                  </>
                ) : <p>Real tokens stay on Dorian’s map. Julianna earns Stars.</p>}
              </div>
            )}
            {tile === 'today' && <TodayPanel profile={profile} />}
            {tile === 'week' && <WeekPanel profile={profile} />}
            {tile === 'fixit' && <FixitPanel profile={profile} grid={grid} nav={nav} />}
            {tile === 'words' && <WordsPanel profile={profile} />}
            {tile === 'money' && <MoneyPanel />}
            {tile === 'reports' && <ReportsPanel />}
            {tile === 'settings' && (
              <div className="mt-4 grid gap-3">
                <ChunkButton tone="blue" data-save-progress onClick={saveBackup}>Save progress (backup file)</ChunkButton>
                <label className="chunk bg-[#eef3ff]">
                  Load progress
                  <input data-load-file type="file" accept=".json,.zip,application/json,application/zip" className="ml-2" onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])} />
                </label>
                <ChunkButton tone="ghost" onClick={async () => {
                  const data = await exportAll()
                  const zip = await packZip('family-learning-progress.json', JSON.stringify(data))
                  const a = document.createElement('a')
                  a.href = URL.createObjectURL(zip)
                  a.download = 'family-learning-progress.zip'
                  a.click()
                }}>Save zip backup</ChunkButton>
                <MuteToggles />
                {msg && <p data-backup-msg>{msg}</p>}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

function tileSummaries(profile: Profile, grid: SkillGrid | null, tokens: ReturnType<typeof tokenTotals>, lessonsDone: number) {
  const today = dateKey()
  const ui = loadUiState()
  const backup = storage.getLastBackup()
  const skills = grid ? skillCounts(grid) : { g: 0, a: 0, r: 0 }
  const fixit = grid ? workNext(grid).length : 0
  if (profile === 'dorian') {
    const day = storage.getPlan('dorian').days[today]
    const done = day ? day.stops.filter((s) => s.done).length : 0
    const k = storage.getKinder('dorian')
    const right = k.answers.filter((a) => a.correct).length
    const acc = k.answers.length ? Math.round((right / k.answers.length) * 100) : 0
    return {
      today: `${done} of 5 stops · ${day?.tokens || 0} tokens`,
      week: `${dorianStreak()} day streak · ${acc}% accuracy`,
      skills: grid ? `${skills.g} green · ${skills.a} amber · ${skills.r} red` : 'Loading skills',
      fixit: `${fixit} in the Fix-it queue`,
      tokens: `${tokens.pending} owed · ${tokens.given} given`,
      words: `${k.answers.length} answers · ${k.rounds.length} rounds`,
      money: `${lessonsDone} of 16 lessons`,
      reports: backup ? 'Backup saved' : 'No backup yet',
      settings: ui.settings.mute || ui.settings.muteDorian ? 'Sound muted' : 'Sound on',
    }
  }
  if (profile === 'julianna') {
    const rs = storage.getResults('julianna')
    const todayN = rs.filter((r) => r.ts.slice(0, 10) === today).length
    const right = rs.filter((r) => r.correct).length
    const acc = rs.length ? Math.round((right / rs.length) * 100) : 0
    const quest = ui.quest[today]
    const stops = quest ? quest.stops.filter((s) => s.done).length : 0
    return {
      today: `${stops} of 5 quest stops · ${todayN} answers`,
      week: `${ui.streak.julianna} day streak · ${acc}% spelling`,
      skills: grid ? `${skills.g} green · ${skills.a} amber · ${skills.r} red` : skillStatus(grid || { dates: [], rows: [], today }),
      fixit: `${fixit} in the Fix-it queue`,
      tokens: 'Stars only · no real tokens',
      words: `${rs.length} spelling · ${storage.getMath().rounds.length} math · ${storage.getReading().rounds.length} reading`,
      money: `${lessonsDone} of 16 lessons`,
      reports: backup ? 'Backup saved' : 'No backup yet',
      settings: ui.settings.mute || ui.settings.muteJulianna ? 'Sound muted' : 'Sound on',
    }
  }
  return {
    today: `${lessonsDone} of 16 lessons finished`,
    week: `${ui.streak.family} day family streak`,
    skills: 'Family uses lesson progress',
    fixit: 'Keep going with the next lesson',
    tokens: 'Tokens stay on Dorian’s map',
    words: 'Money course · 16 lessons',
    money: `${lessonsDone} of 16 lessons`,
    reports: backup ? 'Backup saved' : 'No backup yet',
    settings: ui.settings.mute ? 'Sound muted' : 'Sound on',
  }
}

function skillCounts(grid: SkillGrid) {
  let g = 0, a = 0, r = 0
  grid.rows.forEach((row) => {
    const last = [...row.cells].reverse().find((c) => c.color !== 'n')
    if (!last) return
    if (last.color === 'g') g++
    else if (last.color === 'a') a++
    else if (last.color === 'r') r++
  })
  return { g, a, r }
}

function SkillsView({ grid }: { grid: SkillGrid }) {
  const [pick, setPick] = useState<{ skill: string; date: string; misses: { item: string; n: number }[] } | null>(null)
  return (
    <div className="mt-4 overflow-x-auto" data-skills-grid>
      <h2 className="text-2xl font-bold">Skills grid</h2>
      <table className="border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="text-left">Skill</th>
            {grid.dates.map((d) => <th key={d} className="text-xs">{d.slice(5)}</th>)}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((r) => (
            <tr key={r.id}>
              <td className="pr-2 font-bold">{r.name}</td>
              {r.cells.map((c) => (
                <td key={c.date}>
                  <button
                    type="button"
                    className={'skill-cell ' + c.color}
                    title={c.misses.map((m) => m.item).join(', ')}
                    data-skill-cell={c.color}
                    data-skill-date={c.date}
                    data-skill-id={r.id}
                    onClick={() => setPick({ skill: r.name, date: c.date, misses: c.misses })}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {pick && (
        <div className="mt-3 rounded-xl border p-3" data-skill-misses>
          <div className="font-bold">{pick.skill} · {pick.date}</div>
          {pick.misses.length ? pick.misses.map((m) => <div key={m.item}>{m.item} · missed {m.n}</div>) : <div>No misses on this day.</div>}
        </div>
      )}
      <p className="text-sm">Green is 85% or more. Amber is 60 to 84%. Red is under 60%, or the same item missed twice. Tap a square to see that day’s misses.</p>
    </div>
  )
}

function TodayPanel({ profile }: { profile: Profile }) {
  if (profile === 'dorian') {
    const day = storage.getPlan('dorian').days[dateKey()]
    const done = day ? day.stops.filter((s) => s.done).length : 0
    return <p className="mt-4">Dorian’s map today: {done} of 5 stops. Tokens on the map: {day?.tokens || 0}.</p>
  }
  if (profile === 'julianna') {
    const rs = storage.getResults('julianna').filter((r) => r.ts.slice(0, 10) === dateKey())
    return <p className="mt-4">Julianna spelling answers today: {rs.length}. Math rounds saved: {storage.getMath().rounds.length}.</p>
  }
  const done = Object.keys(storage.getLessons().complete).length
  return <p className="mt-4">Family lessons finished: {done} of 16.</p>
}

function WeekPanel({ profile }: { profile: Profile }) {
  if (profile === 'dorian') {
    const days = Object.values(storage.getPlan('dorian').days)
    const finished = days.filter((d) => d.stops?.every((s) => s.done)).length
    return <p className="mt-4">Dorian maps finished: {finished}. Kindergarten rounds: {storage.getKinder('dorian').rounds.length}.</p>
  }
  if (profile === 'julianna') {
    return <p className="mt-4">Julianna spelling answers saved: {storage.getResults('julianna').length}. Reading rounds: {storage.getReading().rounds.length}.</p>
  }
  return <p className="mt-4">Family lesson stickers stay on the Money lessons tile.</p>
}

function FixitPanel({ profile, grid, nav }: { profile: Profile; grid: SkillGrid | null; nav: (to: string) => void }) {
  const cards = grid ? workNext(grid) : []
  if (!cards.length) return <p className="mt-4">No Fix-it items right now.</p>
  return (
    <div className="mt-4 grid gap-3">
      {cards.map((c) => (
        <div key={c.skill} className="rounded-xl border p-3">
          <div className="font-bold">{c.name}: {c.item || 'practice'}</div>
          <ChunkButton tone="green" className="mt-2" onClick={() => {
            if (profile === 'dorian') nav('/kinder/' + (c.activity || 'sight') + '?preview=1')
            else nav('/play/' + (c.activity === 'reading' ? 'reading' : c.activity === 'multiply' ? 'multiply' : 'review'))
          }}>Launch Fix-it</ChunkButton>
        </div>
      ))}
    </div>
  )
}

function MuteToggles() {
  const [ui, setUi] = useState(loadUiState())
  function flip(key: 'mute' | 'muteJulianna' | 'muteDorian') {
    const next = loadUiState()
    next.settings[key] = !next.settings[key]
    saveUiState(next)
    setUi(next)
  }
  return (
    <div className="grid gap-2" data-mute-toggles>
      <ChunkButton tone="ghost" onClick={() => flip('mute')}>{ui.settings.mute ? 'Unmute all' : 'Mute all'}</ChunkButton>
      <ChunkButton tone="ghost" onClick={() => flip('muteJulianna')}>{ui.settings.muteJulianna ? 'Unmute Julianna' : 'Mute Julianna'}</ChunkButton>
      <ChunkButton tone="ghost" onClick={() => flip('muteDorian')}>{ui.settings.muteDorian ? 'Unmute Dorian' : 'Mute Dorian'}</ChunkButton>
    </div>
  )
}

function WordsPanel({ profile }: { profile: Profile }) {
  const [weeks, setWeeks] = useState<{ id: string; label: string }[]>([])
  const [weekId, setWeekId] = useState(storage.getWeekChoice()?.id || '')
  useEffect(() => { listWeeks().then((w) => {
    setWeeks(w.map((x) => ({ id: x.id, label: x.label })))
    setWeekId((cur) => cur || w[w.length - 1]?.id || '')
  }).catch(() => setWeeks([])) }, [])
  if (profile === 'julianna') {
    const rs = storage.getResults('julianna')
    return (
      <div className="mt-4 grid gap-3" data-words-panel>
        <p>Julianna spelling answers saved: {rs.length}. Math rounds: {storage.getMath().rounds.length}. Reading rounds: {storage.getReading().rounds.length}.</p>
        <label className="font-bold">This week’s spelling list
          <select
            className="ml-2 rounded-lg border-2 px-2 py-1"
            data-week-select
            value={weekId}
            onChange={(e) => {
              const newest = weeks[weeks.length - 1]?.id || null
              storage.setWeekChoice(e.target.value, newest)
              setWeekId(e.target.value)
            }}
          >
            {weeks.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
        </label>
      </div>
    )
  }
  if (profile === 'dorian') {
    const k = storage.getKinder('dorian')
    return <p className="mt-4">Kindergarten answers: {k.answers.length}. Rounds: {k.rounds.length}.</p>
  }
  return <p className="mt-4">Family lesson progress is on the Money lessons tile.</p>
}

function MoneyPanel() {
  const [n, setN] = useState(16)
  useEffect(() => { loadLessonsIndex().then((l) => setN(l.length)) }, [])
  const done = Object.keys(storage.getLessons().complete).length
  return <p className="mt-4">Family money lessons finished: {done} of {n}.</p>
}

function ReportsPanel() {
  return (
    <div className="mt-4">
      <p>Print this page for a paper snapshot. CSV export uses Julianna’s saved spelling results.</p>
      <ChunkButton tone="ghost" onClick={() => window.print()}>Print</ChunkButton>
    </div>
  )
}
