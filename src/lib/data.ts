import { asset } from './uid'
import { storage } from './storage'

export type WeekWord = {
  word: string
  clue: string
  riddle?: string
  sentence?: string
  syllables: string[]
}
export type WeekFile = {
  id: string
  subject: string
  title?: string
  label?: string
  words: WeekWord[]
  patterns?: { label: string; letters: string[] | string; color: string }[]
  syllableColors?: string[]
}
export type WeekEntry = { id: string; subject: string; label: string; file: string }

export type LetterPic = { e: string; word: string }
export type LettersFile = {
  start: string[]
  extended: string[]
  letters: Record<string, { say: string; pics: LetterPic[]; sameSound?: string[]; position?: string }>
}
export type CvcFile = { words: { word: string; e: string; tier: number }[]; tiers: { letters?: string[]; add?: string[] }[] }
export type SightWord = { word: string; sentence: string; pic: string; wrong: string[]; fits?: string[]; pre?: string; post?: string }
export type Passage = {
  id: string
  title: string
  emoji: string
  blurb: string
  text: string
  questions: { prompt: string; choices: string[]; answer: number }[]
}

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(asset(path), { cache: 'no-cache' })
  if (!r.ok) throw new Error('Could not load ' + path)
  return r.json() as Promise<T>
}

export async function listWeeks(): Promise<WeekEntry[]> {
  const data = await getJson<{ weeks: WeekEntry[] }>('data/weeks.json')
  return data.weeks.slice().sort((a, b) => a.id < b.id ? -1 : 1)
}

export async function loadWeek(entry: WeekEntry): Promise<WeekFile> {
  const wk = await getJson<WeekFile>('data/' + entry.file)
  wk.id = wk.id || entry.id
  wk.label = wk.label || entry.label
  return wk
}

export async function currentWeek(): Promise<WeekFile> {
  const list = await listWeeks()
  const newest = list[list.length - 1]
  const chosen = storage.getWeekChoice()
  let entry = newest
  if (chosen) {
    const hit = list.find((w) => w.id === chosen.id)
    if (hit && (chosen.newest === newest.id || hit.id === newest.id)) entry = hit
  }
  return loadWeek(entry)
}

export async function loadAllWeeks(): Promise<WeekFile[]> {
  const list = await listWeeks()
  return Promise.all(list.map(loadWeek))
}

export const loadLetters = () => getJson<LettersFile>('data/kinder/letters.json')
export const loadCvc = () => getJson<CvcFile>('data/kinder/cvc.json')
export const loadLevels = () => getJson<{ games: Record<string, { levels: number; title: string; labels: string[] }> }>('data/kinder/levels.json')
export const loadSkillsMap = () => getJson<{ skills: { id: string; name: string }[]; games: Record<string, string> }>('data/kinder/skills.json')
export const loadCounting = () => getJson<Record<string, unknown>>('data/kinder/counting.json')
export const loadAdding = () => getJson<Record<string, unknown>>('data/kinder/adding.json')
export const loadSightSettings = () => getJson<{ rules: Record<string, unknown>; distractors: string[] }>('data/sight/settings.json')
export const loadPassages = () => getJson<{ passages: Passage[]; benchmarks: { start: number; school: number; goal: number } }>('data/reading/passages.json')
export const loadLessonsIndex = () => getJson<{ id: number; unit: number; unitTitle: string; title: string; icon?: string; status: string }[]>('data/money/lessons.json')
export const loadLesson = (n: number) => getJson<LessonFile>('data/money/lesson-' + n + '.json')
export const loadFamilyNumbers = () => getJson<Record<string, unknown>>('data/money/family-numbers.json')

export async function loadSightWords(): Promise<SightWord[]> {
  const weeks = await getJson<{ weeks: { file: string }[] }>('data/sight/weeks.json')
  const files = await Promise.all(weeks.weeks.map((w) => getJson<{ words: SightWord[] }>('data/sight/' + w.file)))
  const byWord = new Map<string, SightWord>()
  files.forEach((f) => f.words.forEach((w) => {
    const prev = byWord.get(w.word)
    byWord.set(w.word, prev ? { ...prev, ...w } : w)
  }))
  return [...byWord.values()]
}

export type LessonFile = {
  id: number
  title: string
  sticker: string
  screens: LessonScreen[]
  talk: { q: string; note?: string }[]
  solo?: { julianna?: SoloFollow; dorian?: SoloFollow }
  market?: boolean
}

export type LessonScreen = {
  kind: string
  title?: string
  text?: string
  prompt?: string
  art?: { kind: string; items?: unknown[]; alt?: string; n?: number }
  options?: { label: string; why: string; e?: string; best?: boolean }[]
}

export type SoloFollow = {
  title: string
  intro: string
  sticker: string
  items: { type: string; id: string; prompt: string; options?: { label: string; right?: boolean }[]; why?: string; hint?: string }[]
}

export function letterColors(week: WeekFile, w: WeekWord): (string | null)[] {
  const out: (string | null)[] = new Array(w.word.length).fill(null)
  if (week.syllableColors && week.syllableColors.length && w.syllables) {
    let i = 0
    w.syllables.forEach((part, k) => {
      for (let j = 0; j < part.length; j++) out[i++] = week.syllableColors![k % week.syllableColors!.length]
    })
    return out
  }
  ;(week.patterns || []).forEach((p) => {
    const parts = Array.isArray(p.letters) ? p.letters : [String(p.letters)]
    parts.forEach((part) => {
      const at = w.word.indexOf(part)
      if (at >= 0) for (let j = 0; j < part.length; j++) if (!out[at + j]) out[at + j] = p.color
    })
  })
  return out
}
