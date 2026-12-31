import { asset } from './uid'
import { playRecording } from './recordings'
import { storage } from './storage'

type ElManifest = Record<string, string>
type ClipManifest = { clips?: Record<string, { file: string }> }

let elManifest: ElManifest | null = null
let kinderManifest: ClipManifest | null = null
let round2Manifest: ClipManifest | null = null
let speaking = false
let speakGen = 0
let currentAudio: HTMLAudioElement | null = null

const MARK = /\{\{([swgtnm]):([a-z0-9-]+)\|([^}]*)\}\}/g

const PROMPT_BY_TEXT: Record<string, string> = {
  'hi dorian lets play todays map': 'prompt-dorian-hello',
  'hi julianna lets play todays quest': 'prompt-julianna-hello',
  'find the word': 'prompt-find-the-word',
  'how many': 'prompt-how-many',
  'how many more make ten': 'prompt-how-many-more-make-ten',
  'how many full groups': 'prompt-how-many-full-groups',
  'count by tens what number': 'prompt-count-by-tens',
  'push or pull': 'prompt-push-or-pull',
  'which picture rhymes': 'prompt-which-rhymes',
  go: 'prompt-go',
  yes: 'prompt-yes',
  'lets try again': 'prompt-try-again',
  'hear it again': 'prompt-hear-it-again',
  'mission done': 'prompt-mission-done',
  'lesson start': 'prompt-lesson-start',
  'we finished': 'prompt-we-finished',
}

async function loadJson<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(asset(path), { cache: 'no-cache' })
    if (!r.ok) return null
    return await r.json() as T
  } catch {
    return null
  }
}

export async function loadManifests() {
  if (!elManifest) elManifest = (await loadJson<ElManifest>('audio/el-manifest.json')) || {}
  if (!kinderManifest) kinderManifest = (await loadJson<ClipManifest>('audio/kinder/manifest.json')) || { clips: {} }
  if (!round2Manifest) round2Manifest = (await loadJson<ClipManifest>('audio/round2/manifest.json')) || { clips: {} }
}

function rankVoice(v: SpeechSynthesisVoice) {
  const n = (v.name + ' ' + v.lang).toLowerCase()
  let s = 0
  if (/natural|neural|enhanced|premium|online/.test(n)) s += 8
  if (/google us english|samantha|aria|jenny|guy/.test(n)) s += 5
  if (v.lang.toLowerCase().startsWith('en')) s += 3
  if (/espeak|compact|novelty|whisper/.test(n)) s -= 6
  return s
}

function pickVoice(): SpeechSynthesisVoice | null {
  const prefs = storage.getVoice()
  const voices = speechSynthesis.getVoices()
  if (prefs?.voice) {
    const hit = voices.find((v) => v.voiceURI === prefs.voice)
    if (hit) return hit
  }
  return voices.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null
}

function speakBrowser(text: string, rate = 0.9): Promise<void> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis || !text.trim()) { resolve(); return }
    let done = false
    const finish = () => { if (!done) { done = true; resolve() } }
    const u = new SpeechSynthesisUtterance(text)
    const v = pickVoice()
    if (v) u.voice = v
    const prefs = storage.getVoice()
    u.rate = Math.max(0.6, Math.min(1.1, (prefs?.rate || 0.85) * rate))
    u.onend = finish
    u.onerror = finish
    try { speechSynthesis.cancel() } catch { /* ignore */ }
    try { speechSynthesis.speak(u) } catch { finish(); return }
    const ms = Math.min(12000, Math.max(1800, text.length * 90))
    window.setTimeout(finish, ms)
  })
}

function stopCurrentAudio() {
  if (!currentAudio) return
  try { currentAudio.pause() } catch { /* ignore */ }
  currentAudio = null
}

function playUrl(url: string, rate = 1, gen = speakGen): Promise<boolean> {
  return new Promise((resolve) => {
    if (gen !== speakGen) { resolve(false); return }
    stopCurrentAudio()
    const audio = new Audio(url)
    currentAudio = audio
    audio.playbackRate = rate
    const finish = (ok: boolean) => {
      if (currentAudio === audio) currentAudio = null
      resolve(ok && gen === speakGen)
    }
    audio.onended = () => finish(true)
    audio.onerror = () => finish(false)
    audio.play().catch(() => finish(false))
  })
}

function slugText(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function promptKeyForText(text: string) {
  const norm = text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  return PROMPT_BY_TEXT[norm] || ''
}

function numberKey(text: string) {
  const norm = text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  if (norm === 'none') return 'num-none'
  if (/^\d+$/.test(norm)) {
    const n = Number(norm)
    if (n >= 0 && n <= 30) return 'num-' + n
  }
  return ''
}

function elPath(id: string) {
  if (!elManifest) return ''
  if (elManifest[id]) return elManifest[id]
  const slug = slugText(id)
  if (slug && elManifest[slug]) return elManifest[slug]
  if (slug && elManifest[slug + '-']) return elManifest[slug + '-']
  const prompt = promptKeyForText(id)
  if (prompt && elManifest[prompt]) return elManifest[prompt]
  const num = numberKey(id)
  if (num && elManifest[num]) return elManifest[num]
  return ''
}

async function playClipId(id: string, rate = 1, gen = speakGen): Promise<boolean> {
  if (gen !== speakGen) return false
  if (await playRecording(id, rate < 0.8 ? 0.75 : rate)) return gen === speakGen
  if (gen !== speakGen) return false
  await loadManifests()
  if (gen !== speakGen) return false
  const el = elPath(id)
  if (el && await playUrl(asset(el), rate, gen)) return true
  const k = kinderManifest?.clips?.[id]
  if (k && await playUrl(asset('audio/kinder/' + k.file), rate, gen)) return true
  const r = round2Manifest?.clips?.[id]
  if (r && await playUrl(asset('audio/round2/' + r.file), rate, gen)) return true
  return false
}

function clipForMarker(kind: string, id: string) {
  if (kind === 's') return 'sound-' + id
  if (kind === 'w') return 'word-' + id
  if (kind === 'g') return 'sight-' + id
  if (kind === 't') return 'sent-' + id
  if (kind === 'n') return 'num-' + id
  if (kind === 'm') return 'misc-' + id
  return id
}

function beginSpeak() {
  speakGen += 1
  speaking = true
  stopCurrentAudio()
  try { speechSynthesis.cancel() } catch { /* ignore */ }
  return speakGen
}

function endSpeak(gen: number) {
  if (gen === speakGen) speaking = false
}

export function stopSpeech() {
  speakGen += 1
  speaking = false
  stopCurrentAudio()
  try { speechSynthesis.cancel() } catch { /* ignore */ }
}

async function sayMarkers(text: string, rate: number, gen: number) {
  const parts: { clip?: string; text: string }[] = []
  const mark = new RegExp(MARK.source, 'g')
  let last = 0
  let m: RegExpExecArray | null
  while ((m = mark.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) })
    parts.push({ clip: clipForMarker(m[1], m[2]), text: m[3] })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  for (const part of parts) {
    if (gen !== speakGen) return
    if (part.clip && await playClipId(part.clip, rate, gen)) continue
    if (gen !== speakGen) return
    if (part.text.trim()) await sayPlain(part.text, rate, gen)
  }
}

export async function say(text: string, opts?: { rate?: number; clip?: string }): Promise<void> {
  const gen = beginSpeak()
  const rate = opts?.rate || 1
  if (opts?.clip && await playClipId(opts.clip, rate, gen)) { endSpeak(gen); return }
  if (gen !== speakGen) return
  if (new RegExp(MARK.source).test(text)) {
    await sayMarkers(text, rate, gen)
    endSpeak(gen)
    return
  }
  await sayPlain(text, rate, gen)
  endSpeak(gen)
}

async function sayPlain(text: string, rate: number, gen: number) {
  if (gen !== speakGen) return
  const prompt = promptKeyForText(text)
  if (prompt && await playClipId(prompt, rate, gen)) return
  const num = numberKey(text)
  if (num && await playClipId(num, rate, gen)) return
  const clipGuess = text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  if (clipGuess && await playClipId(clipGuess, rate, gen)) return
  const trimmed = slugText(text)
  if (trimmed && trimmed !== clipGuess && await playClipId(trimmed, rate, gen)) return
  if (gen !== speakGen) return
  await speakBrowser(text, rate)
}

export function isSpeaking() { return speaking }

export async function sayClipOrText(clip: string, fallback: string, rate = 1) {
  const gen = beginSpeak()
  if (await playClipId(clip, rate, gen)) { endSpeak(gen); return }
  if (gen !== speakGen) return
  await sayPlain(fallback, rate, gen)
  endSpeak(gen)
}
