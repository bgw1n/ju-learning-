import { storage, type KinderAnswer, type KinderState, type PlanDay, type PlanState, type PlanStop } from './storage'
import { addDays, dateKey, parseDate, uid } from './uid'
import { loadSightWords } from './data'

export const STOP_TOKENS = 2
export const DAY_TOKENS = 10
export const TOKEN_GOAL = 100

export const GAMES: Record<string, { icon: string; title: string; subject: string; shelf: string }> = {
  warmup: { icon: '☀️', title: 'Warm-up', subject: 'mix', shelf: 'warmup' },
  letters: { icon: '🔤', title: 'Letter sounds', subject: 'reading', shelf: 'reading' },
  build: { icon: '🧱', title: 'Build a word', subject: 'reading', shelf: 'reading' },
  sight: { icon: '👀', title: 'Sight words', subject: 'reading', shelf: 'reading' },
  rhyme: { icon: '🎵', title: 'Rhyme', subject: 'reading', shelf: 'reading' },
  rsort: { icon: '🦋', title: 'Rhyme sort', subject: 'reading', shelf: 'reading' },
  who: { icon: '🐻', title: 'Who is it?', subject: 'reading', shelf: 'reading' },
  look: { icon: '🔎', title: 'Look and tap', subject: 'reading', shelf: 'reading' },
  count: { icon: '🔢', title: 'Count', subject: 'math', shelf: 'math' },
  add: { icon: '➕', title: 'Add it up', subject: 'math', shelf: 'math' },
  more: { icon: '⚖️', title: 'Which has more?', subject: 'math', shelf: 'math' },
  take: { icon: '🎈', title: 'Take away', subject: 'math', shelf: 'math' },
  shapes: { icon: '🔺', title: 'Shapes', subject: 'math', shelf: 'math' },
  sort: { icon: '📦', title: 'Sort', subject: 'math', shelf: 'math' },
  graph: { icon: '📊', title: 'Picture graph', subject: 'math', shelf: 'math' },
  cal: { icon: '📅', title: 'Yesterday and tomorrow', subject: 'math', shelf: 'math' },
  hundred: { icon: '💯', title: 'Missing number', subject: 'math', shelf: 'math' },
  frames: { icon: '🔟', title: 'Ten frames', subject: 'math', shelf: 'math' },
  groups: { icon: '🧺', title: 'Groups of 10', subject: 'math', shelf: 'math' },
  tens: { icon: '⭐', title: 'Count by 10s', subject: 'math', shelf: 'math' },
  push: { icon: '🚪', title: 'Push or pull', subject: 'move', shelf: 'move' },
}

export const SHELF_GAMES = Object.keys(GAMES).filter((id) => id !== 'warmup')

function packetOf(dateStr: string) {
  const wd = parseDate(dateStr).getDay()
  const packet = wd === 0 ? 7 : wd
  const math = packet === 2 || packet === 4
  return { packet, subject: math ? 'math' as const : 'reading' as const, weekday: wd }
}

function lastPlayed(kinder: KinderState, activity: string) {
  let ts = ''
  kinder.rounds.forEach((r) => {
    if (r && r.activity === activity && !r.warmup && typeof r.ts === 'string' && r.ts > ts) ts = r.ts
  })
  return ts
}

function mathActivity(date: string) {
  const d = parseDate(date)
  const epoch = new Date(2026, 0, 6)
  const days = Math.round((d.getTime() - epoch.getTime()) / 86400000)
  const info = packetOf(date)
  const idx = Math.floor(days / 7) * 2 + (info.packet === 4 ? 1 : 0)
  const games = ['frames', 'groups', 'tens']
  return games[((idx % 3) + 3) % 3]
}

function stop(id: string, slot: string, activity: string, title: string, detail: string, icon: string, extra?: Partial<PlanStop>): PlanStop {
  return {
    id, slot, activity, title, detail, icon, item: '', choices: [], done: false, right: 0, total: 0, tokens: 0,
    ...extra,
  }
}

export function pickStops(kinder: KinderState, date: string, focusWords: string[]): PlanDay {
  const info = packetOf(date)
  const skill = (info.packet === 2 || info.packet === 4)
    ? { activity: mathActivity(date), detail: GAMES[mathActivity(date)].title }
    : { activity: 'sight', detail: focusWords.length ? focusWords.join(', ') : 'Sight words' }
  const reviewPool = (info.subject === 'math'
    ? ['letters', 'build', 'rhyme', 'rsort', 'who', 'look']
    : ['count', 'more', 'take', 'shapes', 'sort']).filter((a) => a !== skill.activity)
  reviewPool.sort((a, b) => lastPlayed(kinder, a) < lastPlayed(kinder, b) ? -1 : 1)
  const review = reviewPool[0] || 'rhyme'
  const bonus = ['rhyme', 'shapes', 'push', 'take', 'more', 'look'].filter((a) => a !== skill.activity && a !== review).slice(0, 3)
  return {
    date,
    packetDay: info.packet,
    subject: info.subject,
    stops: [
      stop('warmup', 'warmup', 'warmup', 'Warm-up', 'A mixed round', '☀️'),
      stop('new', 'new', skill.activity, 'New skill', skill.detail, '🌱'),
      stop('review', 'review', review, 'Review', GAMES[review].title, '🎵'),
      stop('fix', 'fix', skill.activity, 'Fix-it', 'Practice what needs another look', '🔧'),
      stop('bonus', 'bonus', '', 'Bonus', 'You pick', '🎮', { choices: bonus }),
    ],
    chest: false,
    openedThrough: 0,
    freePlay: false,
    tokens: 0,
  }
}

export async function ensureToday(): Promise<PlanDay> {
  const plan = storage.getPlan('dorian')
  const date = dateKey()
  if (plan.days[date] && plan.days[date].stops?.length === 5) return plan.days[date]
  const kinder = storage.getKinder('dorian')
  let focus: string[] = []
  try {
    const words = await loadSightWords()
    focus = words.slice(-3).map((w) => w.word)
  } catch { /* map still builds */ }
  const day = pickStops(kinder, date, focus)
  plan.days[date] = day
  storage.setPlan('dorian', plan)
  return day
}

export function isUnlocked(day: PlanDay, i: number) {
  if (i <= (day.openedThrough || 0)) return true
  for (let j = 0; j < i; j++) if (!day.stops[j].done) return false
  return true
}

export function nextIndex(day: PlanDay) {
  for (let i = 0; i < day.stops.length; i++) if (!day.stops[i].done && isUnlocked(day, i)) return i
  return -1
}

export function completeStop(slot: string, activity: string, right: number, total: number) {
  const plan = storage.getPlan('dorian')
  const date = dateKey()
  const day = plan.days[date]
  if (!day) return plan
  const stopRow = day.stops.find((s) => s.slot === slot) || day.stops.find((s) => s.activity === activity && !s.done)
  if (stopRow && !stopRow.done) {
    stopRow.done = true
    stopRow.activity = activity || stopRow.activity
    stopRow.right = right
    stopRow.total = total
    stopRow.tokens = STOP_TOKENS
    day.tokens = day.stops.reduce((n, s) => n + (s.done ? STOP_TOKENS : 0), 0)
    const idx = day.stops.indexOf(stopRow)
    day.openedThrough = Math.max(day.openedThrough, idx)
    plan.ledger.push({ id: uid(), ts: new Date().toISOString(), date, kind: 'earn', amount: STOP_TOKENS, stop: stopRow.slot })
  }
  storage.setPlan('dorian', plan)
  return plan
}

export function openChest() {
  const plan = storage.getPlan('dorian')
  const day = plan.days[dateKey()]
  if (day && day.stops.every((s) => s.done)) {
    day.chest = true
    day.freePlay = true
    storage.setPlan('dorian', plan)
  }
  return plan
}

export function tokenTotals(plan: PlanState = storage.getPlan('dorian')) {
  let earned = 0, given = 0
  plan.ledger.forEach((e) => {
    if (e.kind === 'earn') earned += e.amount
    if (e.kind === 'given') given += e.amount
  })
  const day = plan.days[dateKey()]
  return { earned, given, pending: Math.max(0, earned - given), goal: TOKEN_GOAL, today: day ? day.tokens : 0 }
}

export function markGiven() {
  const plan = storage.getPlan('dorian')
  const tot = tokenTotals(plan)
  if (tot.pending <= 0) return plan
  plan.ledger.push({ id: uid(), ts: new Date().toISOString(), date: dateKey(), kind: 'given', amount: tot.pending, stop: '' })
  storage.setPlan('dorian', plan)
  return plan
}

export function missionDone(day?: PlanDay) {
  return !!(day && day.stops.length && day.stops.every((s) => s.done))
}

export function dorianStreak(plan: PlanState = storage.getPlan('dorian')) {
  let d = parseDate(dateKey())
  if (!missionDone(plan.days[dateKey(d)])) d = addDays(d, -1)
  let n = 0
  while (n < 400 && missionDone(plan.days[dateKey(d)])) { n++; d = addDays(d, -1) }
  return n
}

export function saveKinderAnswer(activity: string, item: string, correct: boolean, extra?: Record<string, unknown>) {
  const k = storage.getKinder('dorian')
  const rec: KinderAnswer = {
    id: uid(),
    ts: new Date().toISOString(),
    session: extra?.session as string || uid(),
    activity,
    item,
    correct,
    tries: extra?.tries || 1,
    hinted: !!extra?.hinted,
    ...extra,
  }
  k.answers.push(rec)
  storage.setKinder('dorian', k)
  return rec
}

export function finishKinderRound(activity: string, right: number, total: number, session: string, streak = 0) {
  const k = storage.getKinder('dorian')
  k.rounds.push({ id: uid(), ts: new Date().toISOString(), session, activity, items: total, clean: right, right, total, streak })
  const share = total ? right / total : 0
  const level = k.levels[activity] || 1
  const recent = k.rounds.filter((r) => r.activity === activity).slice(-2)
  const twoGood = recent.length === 2 && recent.every((r) => Number(r.total) && Number(r.right) / Number(r.total) >= 0.8)
  if ((share >= 0.8 && twoGood) || streak >= 5) {
    k.levels[activity] = level + 1
    k.stars.push({ id: uid(), ts: new Date().toISOString(), activity, level: level + 1, by: streak >= 5 ? 'streak' : 'rounds' })
  }
  storage.setKinder('dorian', k)
  storage.addSticker('dorian', 'kinder', activity + '-' + k.rounds.filter((r) => r.activity === activity).length, true)
}
