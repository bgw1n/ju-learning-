import { loadUiState } from './rewards'

let ctx: AudioContext | null = null

function ac() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  return ctx
}

function muted(who?: 'julianna' | 'dorian') {
  const s = loadUiState().settings
  if (s.mute) return true
  if (who === 'julianna' && s.muteJulianna) return true
  if (who === 'dorian' && s.muteDorian) return true
  return false
}

function tone(freq: number, dur: number, type: OscillatorType, gain = 0.08, delay = 0) {
  const c = ac()
  if (!c) return
  const t = c.currentTime + delay
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export const sfx = {
  tap(who?: 'julianna' | 'dorian') { if (!muted(who)) tone(640, 0.08, 'triangle', 0.05) },
  combo(who?: 'julianna' | 'dorian') {
    if (muted(who)) return
    tone(660, 0.12, 'sine', 0.07)
    tone(880, 0.14, 'sine', 0.07, 0.08)
    tone(1174, 0.16, 'sine', 0.06, 0.16)
  },
  chest(who?: 'julianna' | 'dorian') {
    if (muted(who)) return
    ;[523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.1))
  },
  card(who?: 'julianna' | 'dorian') {
    if (muted(who)) return
    tone(420, 0.18, 'sawtooth', 0.04)
    tone(840, 0.2, 'sine', 0.06, 0.08)
  },
  level(who?: 'julianna' | 'dorian') {
    if (muted(who)) return
    ;[392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.04, i * 0.07))
  },
  go(who?: 'julianna' | 'dorian') {
    if (muted(who)) return
    tone(880, 0.12, 'sine', 0.08)
    tone(1318, 0.16, 'sine', 0.07, 0.09)
  },
}
