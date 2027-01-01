import { PINS } from '../config'
import { storage } from './storage'
import { uid } from './uid'

export const HINT_NEED = 2
export const HINT_RAPID_MS = 3000
export const HINT_CAP = 3

export type HintGate = {
  unlocked: boolean
  used: boolean
  capped: boolean
  rapid: boolean
  misses: number
}

export function newHintGate(): HintGate {
  return { unlocked: false, used: false, capped: false, rapid: false, misses: 0 }
}

export function noteMiss(gate: HintGate, typed: string, prevTyped: string, shownAt: number, lastAt: number, sessionHints: number): HintGate {
  const now = Date.now()
  const rapid = now - shownAt < HINT_RAPID_MS || now - lastAt < HINT_RAPID_MS || (!!typed && typed === prevTyped)
  const misses = rapid ? gate.misses : gate.misses + 1
  const capped = sessionHints >= HINT_CAP
  const unlocked = !capped && (gate.unlocked || misses >= HINT_NEED)
  return { ...gate, rapid, misses, capped, unlocked }
}

export function logHint(opts: { session: string; week: string; game: string; word: string; kind: string; earned?: boolean; how?: string }) {
  storage.addHint('julianna', {
    id: uid(),
    ts: new Date().toISOString(),
    session: opts.session,
    week: opts.week,
    subject: 'spelling',
    game: opts.game,
    word: opts.word,
    kind: opts.kind,
    earned: opts.earned,
    how: opts.how,
  })
}

export function parentPinOk(pin: string) {
  return pin === PINS.parent
}
