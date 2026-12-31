import { loadSkillsMap } from './data'
import { storage, type KinderAnswer, type ResultRec } from './storage'
import { addDays, dateKey, localDate, parseDate } from './uid'

export type SkillCell = { date: string; color: 'n' | 'g' | 'a' | 'r'; played: number; right: number; misses: { activity: string; item: string; n: number }[] }
export type SkillGrid = { dates: string[]; rows: { id: string; name: string; cells: SkillCell[] }[]; today: string }

const JULIANNA_SKILLS = [
  { id: 'spelling', name: 'Spelling' },
  { id: 'reading', name: 'Reading speed' },
  { id: 'math', name: 'Math facts' },
  { id: 'multiply', name: 'Multiplication' },
  { id: 'review', name: 'Review' },
  { id: 'listen', name: 'Listen and type' },
  { id: 'test', name: 'Spelling test' },
  { id: 'quest', name: 'Daily quest' },
]

function colorOf(played: number, right: number, doubleMiss: boolean): SkillCell['color'] {
  if (!played) return 'n'
  if (doubleMiss) return 'r'
  const pct = right / played
  if (pct >= 0.85) return 'g'
  if (pct >= 0.6) return 'a'
  return 'r'
}

export async function dorianGrid(today = dateKey()): Promise<SkillGrid> {
  let map = { skills: [] as { id: string; name: string }[], games: {} as Record<string, string> }
  try { map = await loadSkillsMap() } catch { /* fallback below */ }
  if (!map.skills.length) {
    map = {
      skills: [
        { id: 'sight', name: 'Sight words' }, { id: 'letters', name: 'Letters and sounds' }, { id: 'build', name: 'Word building' },
        { id: 'rhyme', name: 'Rhyme' }, { id: 'count', name: 'Counting' }, { id: 'add', name: 'Adding and taking away' },
        { id: 'shapes', name: 'Shapes and sorting' }, { id: 'time', name: 'Time and calendar' },
      ],
      games: { sight: 'sight', look: 'sight', who: 'sight', letters: 'letters', build: 'build', rhyme: 'rhyme', rsort: 'rhyme', count: 'count', more: 'count', graph: 'count', hundred: 'count', groups: 'count', tens: 'count', add: 'add', take: 'add', frames: 'add', shapes: 'shapes', sort: 'shapes', push: 'shapes', cal: 'time' },
    }
  }
  const answers = storage.getKinder('dorian').answers
  const start = addDays(parseDate(today), -13)
  const dates: string[] = []
  for (let i = 0; i < 14; i++) dates.push(dateKey(addDays(start, i)))
  const rows = map.skills.map((sk) => ({
    id: sk.id,
    name: sk.name,
    cells: dates.map((date) => cellFromKinder(answers, sk.id, date, map.games)),
  }))
  return { dates, rows, today }
}

function cellFromKinder(answers: KinderAnswer[], skillId: string, date: string, games: Record<string, string>): SkillCell {
  const day = answers.filter((a) => a && games[String(a.activity || '')] === skillId && localDate(String(a.ts || '')) === date)
  if (!day.length) return { date, color: 'n', played: 0, right: 0, misses: [] }
  const byItem: Record<string, { activity: string; item: string; n: number }> = {}
  let right = 0
  day.forEach((a) => {
    if (a.correct) { right++; return }
    const item = String(a.item || '')
    const key = a.activity + '|' + item
    if (!byItem[key]) byItem[key] = { activity: String(a.activity), item, n: 0 }
    byItem[key].n++
  })
  const misses = Object.values(byItem).sort((a, b) => b.n - a.n)
  return { date, color: colorOf(day.length, right, misses.some((m) => m.n >= 2)), played: day.length, right, misses }
}

function juliannaSkillOf(r: ResultRec): string {
  if (r.subject === 'reading' || r.type === 'reading') return 'reading'
  if (r.subject === 'math' && (r.type === 'multiply' || String(r.word).includes('×') || String(r.word).includes('x'))) return 'multiply'
  if (r.subject === 'math' || r.type === 'flash') return 'math'
  if (r.type === 'review') return 'review'
  if (r.type === 'listen') return 'listen'
  if (r.type === 'test') return 'test'
  if (r.type === 'quest') return 'quest'
  return 'spelling'
}

export function juliannaGrid(today = dateKey()): SkillGrid {
  const results = storage.getResults('julianna')
  const math = storage.getMath().rounds
  const reading = storage.getReading().rounds
  const start = addDays(parseDate(today), -13)
  const dates: string[] = []
  for (let i = 0; i < 14; i++) dates.push(dateKey(addDays(start, i)))

  const rows = JULIANNA_SKILLS.map((sk) => ({
    id: sk.id,
    name: sk.name,
    cells: dates.map((date) => {
      const misses: { activity: string; item: string; n: number }[] = []
      let played = 0, right = 0
      if (sk.id === 'math' || sk.id === 'multiply') {
        math.filter((r) => localDate(r.ts) === date && ((sk.id === 'multiply') === (r.mode === 'multiply'))).forEach((r) => {
          played += Math.max(1, r.score + Object.values(r.misses).reduce((a, b) => a + b, 0))
          right += r.score
          Object.entries(r.misses).forEach(([item, n]) => misses.push({ activity: sk.id, item, n }))
        })
      } else if (sk.id === 'reading') {
        reading.filter((r) => localDate(r.ts) === date).forEach((r) => {
          played += 1
          if (r.accuracy >= 85) right += 1
          r.missWords.forEach((w) => misses.push({ activity: 'reading', item: w, n: 1 }))
        })
      } else {
        results.filter((r) => localDate(r.ts) === date && juliannaSkillOf(r) === sk.id).forEach((r) => {
          played++
          if (r.correct) right++
          else misses.push({ activity: r.type, item: r.word, n: 1 })
        })
      }
      const grouped: Record<string, { activity: string; item: string; n: number }> = {}
      misses.forEach((m) => {
        const k = m.activity + '|' + m.item
        if (!grouped[k]) grouped[k] = { ...m, n: 0 }
        grouped[k].n += m.n
      })
      const list = Object.values(grouped).sort((a, b) => b.n - a.n)
      return { date, color: colorOf(played, right, list.some((m) => m.n >= 2)), played, right, misses: list }
    }),
  }))
  return { dates, rows, today }
}

export function skillStatus(grid: SkillGrid) {
  let red = 0, amber = 0, played = false
  grid.rows.forEach((row) => {
    const cells = row.cells.filter((c) => c.date <= grid.today && c.color !== 'n')
    if (!cells.length) return
    played = true
    const last = cells[cells.length - 1]
    if (last.color === 'r') red++
    else if (last.color === 'a') amber++
  })
  if (!played) return 'Nothing yet'
  if (!red && !amber) return 'All strong'
  return [red ? red + ' red' : '', amber ? amber + ' amber' : ''].filter(Boolean).join(', ')
}

export function workNext(grid: SkillGrid) {
  const playedDates = grid.dates.filter((d) => grid.rows.some((r) => r.cells.find((c) => c.date === d && c.color !== 'n')))
  const window = playedDates.slice(-3)
  const cards: { skill: string; name: string; tone: string; item: string; activity: string; misses: number }[] = []
  grid.rows.forEach((row) => {
    const cells = window.map((date) => row.cells.find((c) => c.date === date)!).filter(Boolean)
    const redDays = cells.filter((c) => c.color === 'r')
    const amberDays = cells.filter((c) => c.color === 'a')
    const latest = [...row.cells].reverse().find((c) => c.color !== 'n')
    const pick = redDays.length ? redDays : amberDays.length ? amberDays : (latest && (latest.color === 'r' || latest.color === 'a') ? [latest] : [])
    if (!pick.length) return
    const top = pick.flatMap((c) => c.misses).sort((a, b) => b.n - a.n)[0]
    cards.push({
      skill: row.id, name: row.name, tone: redDays.length || latest?.color === 'r' ? 'red' : 'amber',
      item: top?.item || '', activity: top?.activity || row.id, misses: top?.n || 0,
    })
  })
  return cards.sort((a, b) => b.misses - a.misses).slice(0, 4)
}
