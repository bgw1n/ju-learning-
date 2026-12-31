import { BACKUP_KEY, EMAIL_KEY, ROLE_KEY, VOICE_KEY, V2_KEYS, WEEK_KEY, type Role } from '../config'
import { isObj, readJson, writeJson } from './json'
import { uid } from './uid'
import { exportRecordings, importRecordings } from './recordings'
import { defaultUiState, loadUiState, saveUiState, type UiState } from './rewards'

export type ProfileId = 'julianna' | 'dorian' | 'family'

export type ResultRec = {
  id: string
  ts: string
  session: string
  week: string
  subject: string
  type: string
  proctored?: boolean
  word: string
  typed: string
  typedAll: string[]
  correct: boolean
  tries: number
  hinted?: boolean
}

export type HintRec = {
  id: string
  ts: string
  session: string
  week: string
  subject: string
  game: string
  word: string
  kind: string
  earned?: boolean
  how?: string
}

export type FlagRec = {
  id: string
  ts: string
  profile: string
  kind: string
  lesson: number
  screen: number
  item?: string
  round?: number
}

export type MoneyState = { done: Record<string, string>; answers: Record<string, unknown>[] }
export type KinderAnswer = Record<string, unknown> & {
  id?: string
  ts?: string
  session?: string
  activity?: string
  item?: string
  correct?: boolean
}
export type KinderState = {
  answers: KinderAnswer[]
  rounds: Record<string, unknown>[]
  levels: Record<string, number>
  stars: Record<string, unknown>[]
}
export type PlanStop = {
  id: string
  slot: string
  activity: string
  title: string
  detail: string
  icon: string
  item: string
  choices: string[]
  done: boolean
  right: number
  total: number
  tokens: number
}
export type PlanDay = {
  date: string
  packetDay: number
  subject: 'math' | 'reading'
  stops: PlanStop[]
  chest: boolean
  openedThrough: number
  freePlay: boolean
  tokens: number
}
export type PlanState = { days: Record<string, PlanDay>; ledger: { id: string; ts: string; date: string; kind: 'earn' | 'given'; amount: number; stop: string }[] }
export type MathState = { rounds: { id: string; ts: string; score: number; misses: Record<string, number>; mode?: string }[] }
export type ReadingState = {
  rounds: {
    id: string
    ts: string
    passageId: string
    passageTitle: string
    wpm: number
    accuracy: number
    wordsRead: number
    misses: number
    seconds: number
    early: boolean
    missWords: string[]
    compCorrect: number
    compTotal: number
  }[]
  flashWpm: number
  smoothStreak: number
  smoothAt: number
}
export type LessonState = { complete: Record<string, string>; override: Record<string, 'open' | 'locked'> }
export type Stickers = Record<string, Record<string, unknown>>

const KINDER_LEVELED = ['letters', 'build', 'sight', 'count', 'add', 'more', 'look', 'rhyme', 'shapes', 'push', 'take', 'rsort', 'who', 'sort', 'graph', 'cal', 'hundred', 'frames', 'groups', 'tens']

function keysFor(id: ProfileId) {
  const mid = id === 'julianna' ? '' : id + '_'
  return {
    results: 'ju_' + mid + 'results_v1',
    stickers: 'ju_' + mid + 'stickers_v1',
    hints: 'ju_' + mid + 'hints_v1',
    flags: 'ju_' + mid + 'flags_v1',
    money: 'ju_' + mid + 'money_v1',
    kinder: 'ju_' + mid + 'kinder_v1',
    plan: 'ju_' + mid + 'plan_v1',
    math: 'ju_math_v1',
    reading: 'ju_reading_v1',
    lessons: 'ju_family_lessons_v1',
  }
}

function snapReadWpm(n: unknown, fallback: number) {
  let w = Math.round(Number(n))
  if (!isFinite(w)) return fallback
  w = Math.round(w / 5) * 5
  if (w < 40) return 40
  if (w > 200) return 200
  return w
}

function moneyClean(v: unknown): MoneyState {
  const m: MoneyState = { done: {}, answers: [] }
  if (isObj(v)) {
    if (isObj(v.done)) for (const k in v.done) if (typeof v.done[k] === 'string') m.done[k] = v.done[k] as string
    if (Array.isArray(v.answers)) m.answers = v.answers.filter((r) => r && typeof r === 'object') as Record<string, unknown>[]
  }
  return m
}

function kinderClean(v: unknown): KinderState {
  const k: KinderState = { answers: [], rounds: [], levels: {}, stars: [] }
  if (isObj(v)) {
    if (Array.isArray(v.answers)) k.answers = v.answers.filter((r) => r && typeof r === 'object') as KinderAnswer[]
    if (Array.isArray(v.rounds)) k.rounds = v.rounds.filter((r) => r && typeof r === 'object') as Record<string, unknown>[]
    if (isObj(v.levels)) {
      KINDER_LEVELED.forEach((a) => {
        const n = Number((v.levels as Record<string, unknown>)[a])
        if (isFinite(n) && n >= 1) k.levels[a] = Math.floor(n)
      })
    }
    if (Array.isArray(v.stars)) k.stars = v.stars.filter((r) => r && typeof r === 'object' && typeof (r as { activity?: string }).activity === 'string') as Record<string, unknown>[]
  }
  return k
}

function planStopClean(s: unknown): PlanStop | null {
  if (!isObj(s) || typeof s.id !== 'string') return null
  return {
    id: String(s.id),
    slot: typeof s.slot === 'string' ? s.slot : String(s.id),
    activity: typeof s.activity === 'string' ? s.activity : '',
    title: typeof s.title === 'string' ? s.title : '',
    detail: typeof s.detail === 'string' ? s.detail : '',
    icon: typeof s.icon === 'string' ? s.icon : '',
    item: typeof s.item === 'string' ? s.item : '',
    choices: Array.isArray(s.choices) ? s.choices.filter((x) => typeof x === 'string').slice(0, 3) as string[] : [],
    done: !!s.done,
    right: Math.max(0, Number(s.right) || 0),
    total: Math.max(0, Number(s.total) || 0),
    tokens: Math.max(0, Number(s.tokens) || 0),
  }
}

function planDayClean(date: string, d: unknown): PlanDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isObj(d) || !Array.isArray(d.stops)) return null
  const stops = d.stops.map(planStopClean).filter(Boolean) as PlanStop[]
  if (!stops.length) return null
  return {
    date,
    packetDay: Math.max(1, Math.min(7, Number(d.packetDay) || 1)),
    subject: d.subject === 'math' ? 'math' : 'reading',
    stops: stops.slice(0, 5),
    chest: !!d.chest,
    openedThrough: Math.max(0, Math.min(4, Number(d.openedThrough) || 0)),
    freePlay: !!d.freePlay,
    tokens: Math.max(0, Number(d.tokens) || 0),
  }
}

function planClean(v: unknown): PlanState {
  const p: PlanState = { days: {}, ledger: [] }
  if (!isObj(v)) return p
  if (isObj(v.days)) {
    Object.keys(v.days).forEach((date) => {
      const day = planDayClean(date, (v.days as Record<string, unknown>)[date])
      if (day) p.days[date] = day
    })
  }
  if (Array.isArray(v.ledger)) {
    p.ledger = v.ledger
      .filter((e) => isObj(e) && typeof e.id === 'string' && (e.kind === 'earn' || e.kind === 'given') && typeof e.date === 'string')
      .map((e) => ({
        id: String(e.id),
        ts: typeof e.ts === 'string' ? e.ts : '',
        date: String(e.date),
        kind: e.kind as 'earn' | 'given',
        amount: Math.max(0, Number(e.amount) || 0),
        stop: typeof e.stop === 'string' ? e.stop : '',
      }))
  }
  return p
}

function mathClean(v: unknown): MathState {
  const m: MathState = { rounds: [] }
  if (isObj(v) && Array.isArray(v.rounds)) {
    v.rounds.forEach((r) => {
      if (!isObj(r) || typeof r.ts !== 'string' || !isFinite(Number(r.score))) return
      const misses: Record<string, number> = {}
      if (isObj(r.misses)) for (const k in r.misses) {
        const n = Math.floor(Number(r.misses[k]))
        if (k && isFinite(n) && n > 0) misses[k] = n
      }
      m.rounds.push({
        id: typeof r.id === 'string' ? r.id : '',
        ts: r.ts,
        score: Math.max(0, Math.floor(Number(r.score))),
        misses,
        mode: typeof r.mode === 'string' ? r.mode : undefined,
      })
    })
  }
  return m
}

function readingClean(v: unknown): ReadingState {
  const out: ReadingState = { rounds: [], flashWpm: 60, smoothStreak: 0, smoothAt: 60 }
  if (!isObj(v)) return out
  out.flashWpm = snapReadWpm(v.flashWpm, 60)
  out.smoothAt = snapReadWpm(v.smoothAt, out.flashWpm)
  const streak = Math.floor(Number(v.smoothStreak))
  if (isFinite(streak) && streak > 0) out.smoothStreak = Math.min(50, streak)
  if (Array.isArray(v.rounds)) {
    v.rounds.forEach((r) => {
      if (!isObj(r) || typeof r.ts !== 'string' || !isFinite(Number(r.wpm))) return
      const missWords: string[] = []
      if (Array.isArray(r.missWords)) r.missWords.forEach((w) => { if (typeof w === 'string' && w) missWords.push(w.toLowerCase()) })
      out.rounds.push({
        id: typeof r.id === 'string' ? r.id : '',
        ts: r.ts,
        passageId: typeof r.passageId === 'string' ? r.passageId : '',
        passageTitle: typeof r.passageTitle === 'string' ? r.passageTitle : '',
        wpm: Math.max(0, Math.round(Number(r.wpm))),
        accuracy: Math.max(0, Math.min(100, Math.round(Number(r.accuracy) || 0))),
        wordsRead: Math.max(0, Math.floor(Number(r.wordsRead) || 0)),
        misses: Math.max(0, Math.floor(Number(r.misses) || 0)),
        seconds: Math.max(0, Math.round(Number(r.seconds) || 0)),
        early: !!r.early,
        missWords,
        compCorrect: Math.max(0, Math.floor(Number(r.compCorrect) || 0)),
        compTotal: Math.max(0, Math.floor(Number(r.compTotal) || 0)),
      })
    })
  }
  return out
}

function lessonClean(v: unknown): LessonState {
  const s: LessonState = { complete: {}, override: {} }
  if (isObj(v)) {
    if (isObj(v.complete)) for (const k in v.complete) if (typeof v.complete[k] === 'string') s.complete[k] = v.complete[k] as string
    if (isObj(v.override)) for (const k in v.override) if (v.override[k] === 'open' || v.override[k] === 'locked') s.override[k] = v.override[k] as 'open' | 'locked'
  }
  return s
}

export function profileKeys(id: ProfileId) {
  return keysFor(id)
}

export const storage = {
  getResults(id: ProfileId = 'julianna') { return readJson<ResultRec[]>(keysFor(id).results, []) },
  addResult(id: ProfileId, rec: ResultRec) {
    const all = this.getResults(id)
    all.push(rec)
    writeJson(keysFor(id).results, all)
    return rec
  },
  getStickers(id: ProfileId = 'julianna') { return readJson<Stickers>(keysFor(id).stickers, {}) },
  addSticker(id: ProfileId, week: string, key: string, value: unknown = true) {
    const st = this.getStickers(id)
    if (!st[week]) st[week] = {}
    st[week][key] = value
    writeJson(keysFor(id).stickers, st)
  },
  getHints(id: ProfileId = 'julianna') { return readJson<HintRec[]>(keysFor(id).hints, []) },
  addHint(id: ProfileId, rec: HintRec) {
    const all = this.getHints(id)
    all.push(rec)
    writeJson(keysFor(id).hints, all)
  },
  getFlags(id: ProfileId = 'julianna') { return readJson<FlagRec[]>(keysFor(id).flags, []) },
  addFlag(id: ProfileId, rec: FlagRec) {
    const all = this.getFlags(id)
    all.push(rec)
    writeJson(keysFor(id).flags, all)
  },
  clearFlags(id: ProfileId) { localStorage.removeItem(keysFor(id).flags) },
  getMoney(id: ProfileId) { return moneyClean(readJson(keysFor(id).money, null)) },
  setMoney(id: ProfileId, v: MoneyState) { writeJson(keysFor(id).money, v) },
  getKinder(id: ProfileId = 'dorian') { return kinderClean(readJson(keysFor(id).kinder, null)) },
  setKinder(id: ProfileId, v: KinderState) { writeJson(keysFor(id).kinder, v) },
  getPlan(id: ProfileId = 'dorian') { return planClean(readJson(keysFor(id).plan, null)) },
  setPlan(id: ProfileId, v: PlanState) { writeJson(keysFor(id).plan, v) },
  getMath() { return mathClean(readJson('ju_math_v1', null)) },
  addMathRound(rec: MathState['rounds'][0]) {
    const m = this.getMath()
    m.rounds.push(rec)
    writeJson('ju_math_v1', m)
    return m
  },
  getReading() { return readingClean(readJson('ju_reading_v1', null)) },
  setReading(v: ReadingState) { writeJson('ju_reading_v1', v) },
  getLessons() { return lessonClean(readJson('ju_family_lessons_v1', null)) },
  setLessons(v: LessonState) { writeJson('ju_family_lessons_v1', v) },
  getVoice() { return readJson<{ voice?: string; rate?: number } | null>(VOICE_KEY, null) },
  setVoice(v: { voice?: string; rate?: number }) { writeJson(VOICE_KEY, v) },
  getLastBackup() {
    const v = readJson<string | null>(BACKUP_KEY, null)
    return typeof v === 'string' && !isNaN(new Date(v).getTime()) ? v : null
  },
  setLastBackup(iso?: string) { writeJson(BACKUP_KEY, iso || new Date().toISOString()) },
  getEmail() { return localStorage.getItem(EMAIL_KEY) || '' },
  setEmail(v: string) { localStorage.setItem(EMAIL_KEY, v) },
  getWeekChoice() {
    const raw = localStorage.getItem(WEEK_KEY)
    if (!raw) return null
    try {
      const o = JSON.parse(raw)
      if (o && o.id) return o as { id: string; newest: string | null }
    } catch { /* older plain id */ }
    return { id: raw, newest: null }
  },
  setWeekChoice(id: string, newest: string | null) {
    localStorage.setItem(WEEK_KEY, JSON.stringify({ id, newest }))
  },
}

function mergeById<T extends { id?: string }>(cur: T[], incoming: T[], dup: (a: T, b: T) => boolean) {
  let added = 0, skipped = 0
  incoming.forEach((r) => {
    if (!r) { skipped++; return }
    if (cur.some((x) => (r.id && x.id === r.id) || dup(x, r))) { skipped++; return }
    cur.push(r)
    added++
  })
  return { added, skipped }
}

export type BackupFile = {
  app: string
  version: number
  exportedAt: string
  results?: ResultRec[]
  stickers?: Stickers
  hints?: HintRec[]
  flags?: FlagRec[]
  money?: MoneyState
  math?: MathState
  reading?: ReadingState
  recordings?: unknown[]
  profiles?: {
    dorian?: {
      results?: ResultRec[]
      stickers?: Stickers
      hints?: HintRec[]
      flags?: FlagRec[]
      money?: MoneyState
      kinder?: KinderState
      plan?: PlanState
    }
    family?: {
      results?: ResultRec[]
      stickers?: Stickers
      hints?: HintRec[]
      flags?: FlagRec[]
      lessons?: LessonState
    }
  }
  ui_v2?: UiState
}

export function isBackup(data: unknown): data is BackupFile {
  return isObj(data) && data.app === 'ju-learning' && (Array.isArray(data.results) || isObj(data.profiles))
}

export async function exportAll(opts?: { recordings?: boolean }): Promise<BackupFile> {
  const out: BackupFile = {
    app: 'ju-learning',
    version: 10,
    exportedAt: new Date().toISOString(),
    results: storage.getResults('julianna'),
    stickers: storage.getStickers('julianna'),
    hints: storage.getHints('julianna'),
    flags: storage.getFlags('julianna'),
    money: storage.getMoney('julianna'),
    math: storage.getMath(),
    reading: storage.getReading(),
    profiles: {
      dorian: {
        results: storage.getResults('dorian'),
        stickers: storage.getStickers('dorian'),
        hints: storage.getHints('dorian'),
        flags: storage.getFlags('dorian'),
        money: storage.getMoney('dorian'),
        kinder: storage.getKinder('dorian'),
        plan: storage.getPlan('dorian'),
      },
      family: {
        results: storage.getResults('family'),
        stickers: storage.getStickers('family'),
        hints: storage.getHints('family'),
        flags: storage.getFlags('family'),
        lessons: storage.getLessons(),
      },
    },
    ui_v2: loadUiState(),
  }
  if (opts?.recordings !== false) {
    try { out.recordings = await exportRecordings() } catch { out.recordings = [] }
  }
  return out
}

export async function importAll(data: unknown) {
  if (!isBackup(data)) throw new Error('not a backup')
  const added = { results: 0, skipped: 0 }

  const jResults = storage.getResults('julianna')
  const r = mergeById(jResults, data.results || [], (a, b) => a.session === b.session && a.type === b.type && a.word === b.word && a.ts === b.ts)
  writeJson(keysFor('julianna').results, jResults)
  added.results = r.added
  added.skipped = r.skipped

  if (data.stickers && isObj(data.stickers)) {
    const st = storage.getStickers('julianna')
    for (const week in data.stickers) {
      if (!st[week]) st[week] = {}
      const src = data.stickers[week] || {}
      for (const k in src) if (!(k in st[week])) st[week][k] = src[k]
    }
    writeJson(keysFor('julianna').stickers, st)
  }
  if (Array.isArray(data.hints)) {
    const hs = storage.getHints('julianna')
    mergeById(hs, data.hints, (a, b) => a.session === b.session && a.game === b.game && a.word === b.word && a.ts === b.ts && a.kind === b.kind)
    writeJson(keysFor('julianna').hints, hs)
  }
  if (Array.isArray(data.flags)) {
    const fs = storage.getFlags('julianna')
    mergeById(fs, data.flags, (a, b) => a.kind === b.kind && a.lesson === b.lesson && a.screen === b.screen && a.ts === b.ts)
    writeJson(keysFor('julianna').flags, fs)
  }
  if (data.money) {
    const cur = storage.getMoney('julianna')
    const inc = moneyClean(data.money)
    for (const k in inc.done) if (!cur.done[k] || inc.done[k] < cur.done[k]) cur.done[k] = inc.done[k]
    mergeById(cur.answers as { id?: string }[], inc.answers as { id?: string }[], (a, b) => JSON.stringify(a) === JSON.stringify(b))
    storage.setMoney('julianna', cur)
  }
  if (data.math) {
    const cur = storage.getMath()
    const inc = mathClean(data.math)
    mergeById(cur.rounds, inc.rounds, (a, b) => a.ts === b.ts && a.score === b.score)
    writeJson('ju_math_v1', cur)
  }
  if (data.reading) {
    const cur = storage.getReading()
    const inc = readingClean(data.reading)
    const had = cur.rounds.length > 0
    mergeById(cur.rounds, inc.rounds, (a, b) => a.ts === b.ts && a.passageId === b.passageId && a.wpm === b.wpm)
    if (!had) {
      cur.flashWpm = inc.flashWpm
      cur.smoothStreak = inc.smoothStreak
      cur.smoothAt = inc.smoothAt
    }
    storage.setReading(cur)
  }

  for (const p of ['dorian', 'family'] as const) {
    const blk = data.profiles?.[p]
    if (!blk) continue
    const rs = storage.getResults(p)
    mergeById(rs, blk.results || [], (a, b) => a.session === b.session && a.type === b.type && a.word === b.word && a.ts === b.ts)
    writeJson(keysFor(p).results, rs)
    if (blk.stickers) {
      const st = storage.getStickers(p)
      for (const week in blk.stickers) {
        if (!st[week]) st[week] = {}
        for (const k in blk.stickers[week] || {}) if (!(k in st[week])) st[week][k] = blk.stickers[week][k]
      }
      writeJson(keysFor(p).stickers, st)
    }
    if (Array.isArray(blk.hints)) {
      const hs = storage.getHints(p)
      mergeById(hs, blk.hints, (a, b) => a.ts === b.ts && a.word === b.word && a.kind === b.kind)
      writeJson(keysFor(p).hints, hs)
    }
    if (Array.isArray(blk.flags)) {
      const fs = storage.getFlags(p)
      mergeById(fs, blk.flags, (a, b) => a.ts === b.ts && a.kind === b.kind && a.lesson === b.lesson)
      writeJson(keysFor(p).flags, fs)
    }
    if (p === 'dorian') {
      const dblk = data.profiles?.dorian
      if (dblk?.money) {
        const cur = storage.getMoney('dorian')
        const inc = moneyClean(dblk.money)
        for (const k in inc.done) if (!cur.done[k]) cur.done[k] = inc.done[k]
        mergeById(cur.answers as { id?: string }[], inc.answers as { id?: string }[], (a, b) => JSON.stringify(a) === JSON.stringify(b))
        storage.setMoney('dorian', cur)
      }
      if (dblk?.kinder) {
        const cur = storage.getKinder('dorian')
        const inc = kinderClean(dblk.kinder)
        mergeById(cur.answers, inc.answers, (a, b) => a.session === b.session && a.activity === b.activity && a.item === b.item && a.ts === b.ts)
        mergeById(cur.rounds as { id?: string }[], inc.rounds as { id?: string }[], (a, b) => JSON.stringify(a) === JSON.stringify(b))
        for (const k in inc.levels) cur.levels[k] = Math.max(cur.levels[k] || 1, inc.levels[k])
        mergeById(cur.stars as { id?: string }[], inc.stars as { id?: string }[], (a, b) => JSON.stringify(a) === JSON.stringify(b))
        storage.setKinder('dorian', cur)
      }
      if (dblk?.plan) {
        const cur = storage.getPlan('dorian')
        const inc = planClean(dblk.plan)
        for (const date in inc.days) {
          if (!cur.days[date]) { cur.days[date] = inc.days[date]; continue }
          const a = cur.days[date], b = inc.days[date]
          a.stops.forEach((s, i) => {
            const o = b.stops[i]
            if (!o) return
            if (o.done && !s.done) Object.assign(s, o)
          })
          if (b.chest) { a.chest = true; a.freePlay = true }
          if (b.freePlay) a.freePlay = true
          a.openedThrough = Math.max(a.openedThrough, b.openedThrough)
          a.tokens = a.stops.reduce((n, s) => n + (s.done ? 2 : 0), 0)
        }
        const ids = new Set(cur.ledger.map((e) => e.id))
        inc.ledger.forEach((e) => { if (!ids.has(e.id)) cur.ledger.push(e) })
        storage.setPlan('dorian', cur)
      }
    }
    if (p === 'family' && data.profiles?.family?.lessons) {
      const s = storage.getLessons()
      const inc = lessonClean(data.profiles.family.lessons)
      for (const k in inc.complete) if (!s.complete[k] || inc.complete[k] < s.complete[k]) s.complete[k] = inc.complete[k]
      for (const k in inc.override) if (!s.override[k]) s.override[k] = inc.override[k]
      storage.setLessons(s)
    }
  }

  if (Array.isArray(data.recordings)) {
    try { await importRecordings(data.recordings) } catch { /* recordings stay as they are */ }
  }
  if (data.ui_v2) saveUiState({ ...defaultUiState(), ...loadUiState(), ...data.ui_v2 })
  return added
}

const LEGACY_KEYS = [
  'ju_results_v1', 'ju_stickers_v1', 'ju_hints_v1', 'ju_flags_v1', 'ju_money_v1', 'ju_math_v1', 'ju_reading_v1',
  'ju_dorian_results_v1', 'ju_dorian_stickers_v1', 'ju_dorian_hints_v1', 'ju_dorian_flags_v1', 'ju_dorian_money_v1',
  'ju_dorian_kinder_v1', 'ju_dorian_plan_v1',
  'ju_family_results_v1', 'ju_family_stickers_v1', 'ju_family_hints_v1', 'ju_family_flags_v1', 'ju_family_lessons_v1',
  'ju_voice_v1', 'ju_lastbackup_v1', 'ju_backup_email_v1', 'ju_week',
]

export function snapshotLegacy() {
  if (localStorage.getItem(V2_KEYS.snapshot)) return
  const snap: Record<string, string | null> = { takenAt: new Date().toISOString() }
  LEGACY_KEYS.forEach((k) => { snap[k] = localStorage.getItem(k) })
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith('ju_') && !k.startsWith('ju_ui_v2_') && !(k in snap)) snap[k] = localStorage.getItem(k)
  }
  localStorage.setItem(V2_KEYS.snapshot, JSON.stringify(snap))
}

export function bootStorage() {
  snapshotLegacy()
  if (!localStorage.getItem(V2_KEYS.worlds)) saveUiState(defaultUiState())
}

export function currentRole(): Role | null {
  const r = sessionStorage.getItem(ROLE_KEY)
  if (r === 'child') return 'julianna'
  if (r === 'julianna' || r === 'dorian' || r === 'family' || r === 'parent') return r
  return null
}

export function setRole(role: Role | null) {
  if (!role) sessionStorage.removeItem(ROLE_KEY)
  else sessionStorage.setItem(ROLE_KEY, role)
}

export function newResult(partial: Partial<ResultRec> & { word: string; type: string; week: string; session: string }): ResultRec {
  return {
    id: uid(),
    ts: new Date().toISOString(),
    subject: 'spelling',
    typed: '',
    typedAll: [],
    correct: false,
    tries: 1,
    ...partial,
  }
}
