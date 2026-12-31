import { loadUiState, saveUiState } from './rewards'
import { dateKey } from './uid'

export type QuestStop = { id: string; title: string; detail: string; icon: string; game: string; done: boolean; right: number; total: number }

export function juliannaQuestToday() {
  const ui = loadUiState()
  const key = dateKey()
  if (!ui.quest[key]) {
    ui.quest[key] = {
      stops: [
        { id: 'spell', done: false, right: 0, total: 0 },
        { id: 'read', done: false, right: 0, total: 0 },
        { id: 'math', done: false, right: 0, total: 0 },
        { id: 'fix', done: false, right: 0, total: 0 },
        { id: 'bonus', done: false, right: 0, total: 0 },
      ],
      chest: false,
      freePlay: false,
    }
    saveUiState(ui)
  }
  return ui.quest[key]
}

export const JULIANNA_STOPS: { id: string; title: string; detail: string; icon: string; game: string }[] = [
  { id: 'spell', title: 'Spelling', detail: 'This week’s words', icon: '📝', game: 'unscramble' },
  { id: 'read', title: 'Reading Speed', detail: 'Flash and read', icon: '📚', game: 'reading' },
  { id: 'math', title: 'Math', detail: 'Facts and 2s 5s 10s', icon: '✖️', game: 'multiply' },
  { id: 'fix', title: 'Fix-it', detail: 'Words to practice', icon: '🔧', game: 'review' },
  { id: 'bonus', title: 'Bonus Boss', detail: 'A mixed challenge', icon: '👑', game: 'match' },
]

export function finishJuliannaStop(id: string, right: number, total: number) {
  const ui = loadUiState()
  const key = dateKey()
  const day = ui.quest[key] || juliannaQuestToday()
  const stop = day.stops.find((s) => s.id === id)
  if (stop) {
    stop.done = true
    stop.right = right
    stop.total = total
  }
  ui.quest[key] = day
  ui.stars += 8
  saveUiState(ui)
}

export function openJuliannaChest() {
  const ui = loadUiState()
  const key = dateKey()
  const day = ui.quest[key]
  if (day && day.stops.every((s) => s.done)) {
    day.chest = true
    day.freePlay = true
    ui.stars += 12
    saveUiState(ui)
  }
}
