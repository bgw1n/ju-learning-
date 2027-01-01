import { asset } from './uid'
import { playRecording } from './recordings'
import { currentRole, storage } from './storage'
import { loadUiState } from './rewards'

type ElManifest = Record<string, string>
type ClipManifest = { clips?: Record<string, { file: string }> }

let elManifest: ElManifest | null = null
let kinderManifest: ClipManifest | null = null
let round2Manifest: ClipManifest | null = null
let speaking = false
let speakGen = 0
let currentAudio: HTMLAudioElement | null = null
let lastClip = ''
let lastFallback = ''
let lastSource: 'clip' | 'browser' | 'mute' | '' = ''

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
  'which picture starts with this sound': 'prompt-which-picture-starts',
  'lets build the word': 'prompt-lets-build',
  'which has more': 'prompt-which-has-more',
  'which row has more': 'prompt-which-row-has-more',
  'tap the shape': 'prompt-tap-the-shape',
  'which bin matches': 'prompt-which-bin-matches',
  'tap the big one': 'prompt-tap-the-big-one',
  'tap the little one': 'prompt-tap-the-little-one',
  'what day is yesterday': 'prompt-what-day-is-yesterday',
  'what day is tomorrow': 'prompt-what-day-is-tomorrow',
  'tap the number': 'prompt-tap-the-number',
  'how many are left': 'prompt-how-many-are-left',
  'tap the letters to build the word': 'prompt-tap-letters-build',
  'listen then type the word': 'prompt-listen-then-type',
  'how many beats': 'prompt-how-many-beats',
  'grow the flower tap letters': 'prompt-grow-the-flower',
  go: 'prompt-go',
  yes: 'prompt-yes',
  'lets try again': 'prompt-try-again',
  'hear it again': 'prompt-hear-it-again',
  'hear the word': 'prompt-hear-it-again',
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

function voiceMuted() {
  const s = loadUiState().settings
  if (s.mute) return true
  const role = currentRole()
  if (role === 'julianna' && s.muteJulianna) return true
  if (role === 'dorian' && s.muteDorian) return true
  return false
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
    if (voiceMuted() || !window.speechSynthesis || !text.trim()) { resolve(); return }
    lastSource = 'browser'
    lastFallback = text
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
    if (voiceMuted()) { resolve(true); return }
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

export function slugText(text: string) {
  return text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function slugAlt(text: string) {
  return text.toLowerCase().replace(/['’]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function promptKeyForText(text: string) {
  const norm = text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  return PROMPT_BY_TEXT[norm] || ''
}

function numberKey(text: string) {
  const norm = text.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  if (norm === 'none') return 'num-none'
  if (/^\d+$/.test(norm)) {
    const n = Number(norm)
    if (n >= 0 && n <= 100) return 'num-' + n
  }
  const words: Record<string, string> = {
    zero: 'num-0', one: 'num-1', two: 'num-2', three: 'num-3', four: 'num-4', five: 'num-5',
    six: 'num-6', seven: 'num-7', eight: 'num-8', nine: 'num-9', ten: 'num-10',
    eleven: 'num-11', twelve: 'num-12', thirteen: 'num-13', fourteen: 'num-14', fifteen: 'num-15',
    sixteen: 'num-16', seventeen: 'num-17', eighteen: 'num-18', nineteen: 'num-19', twenty: 'num-20',
    thirty: 'num-30',
  }
  return words[norm] || ''
}

function candidateIds(id: string): string[] {
  const raw = String(id || '').trim()
  const slug = slugText(raw)
  const alt = slugAlt(raw)
  const out: string[] = []
  const add = (v: string) => { if (v && !out.includes(v)) out.push(v) }
  add(raw)
  add(raw.toLowerCase())
  add(slug)
  add(alt)
  if (slug) add(slug + '-')
  if (alt) add(alt + '-')
  add(raw.replace(/-+$/g, ''))
  for (const piece of [slug, alt]) {
    if (!piece) continue
    add('word-' + piece)
    add('sight-' + piece)
    add('sent-' + piece)
    add('prompt-' + piece)
    add('sound-' + piece)
    add('num-' + piece)
    add('misc-' + piece)
    add('spell-' + piece)
    add('spell-sent-' + piece)
  }
  const prompt = promptKeyForText(raw)
  if (prompt) add(prompt)
  const num = numberKey(raw)
  if (num) add(num)
  if (raw.startsWith('word-') || raw.startsWith('sight-') || raw.startsWith('sent-') || raw.startsWith('prompt-') || raw.startsWith('sound-') || raw.startsWith('num-') || raw.startsWith('misc-')) {
    add(raw)
  }
  return out
}

function elPath(id: string) {
  if (!elManifest) return ''
  for (const key of candidateIds(id)) {
    if (elManifest[key]) return elManifest[key]
  }
  return ''
}

function kinderPath(id: string) {
  const clips = kinderManifest?.clips || {}
  for (const key of candidateIds(id)) {
    if (clips[key]) return 'audio/kinder/' + clips[key].file
  }
  return ''
}

function round2Path(id: string) {
  const clips = round2Manifest?.clips || {}
  for (const key of candidateIds(id)) {
    if (clips[key]) return 'audio/round2/' + clips[key].file
  }
  return ''
}

async function playClipId(id: string, rate = 1, gen = speakGen): Promise<boolean> {
  if (gen !== speakGen) return false
  if (voiceMuted()) { lastSource = 'mute'; return true }
  for (const key of candidateIds(id)) {
    if (await playRecording(key, rate < 0.8 ? 0.75 : rate)) {
      lastClip = key
      lastSource = 'clip'
      return gen === speakGen
    }
  }
  if (gen !== speakGen) return false
  await loadManifests()
  if (gen !== speakGen) return false
  const el = elPath(id)
  if (el && await playUrl(asset(el), rate, gen)) {
    lastClip = id
    lastSource = 'clip'
    return true
  }
  const k = kinderPath(id)
  if (k && await playUrl(asset(k), rate, gen)) {
    lastClip = id
    lastSource = 'clip'
    return true
  }
  const r = round2Path(id)
  if (r && await playUrl(asset(r), rate, gen)) {
    lastClip = id
    lastSource = 'clip'
    return true
  }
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
  lastClip = ''
  lastFallback = ''
  lastSource = ''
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
  if (voiceMuted()) { lastSource = 'mute'; endSpeak(gen); return }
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
  if (voiceMuted()) { lastSource = 'mute'; return }
  const prompt = promptKeyForText(text)
  if (prompt && await playClipId(prompt, rate, gen)) return
  const num = numberKey(text)
  if (num && await playClipId(num, rate, gen)) return
  if (text.trim() && await playClipId(text, rate, gen)) return
  const slug = slugText(text)
  if (slug && await playClipId(slug, rate, gen)) return
  if (slug && await playClipId('word-' + slug, rate, gen)) return
  if (slug && await playClipId('sight-' + slug, rate, gen)) return
  if (slug && await playClipId('sent-' + slug, rate, gen)) return
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length > 1) {
    await loadManifests()
    const pieces = words.map((word) => word.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '')).filter(Boolean)
    const clipFor = (piece: string) => {
      const pieceSlug = slugText(piece)
      return !!(elPath(piece) || elPath('word-' + pieceSlug) || elPath('sight-' + pieceSlug) || (numberKey(piece) && elPath(numberKey(piece))) || kinderPath(piece) || round2Path(piece))
    }
    if (pieces.some(clipFor)) {
      for (const piece of pieces) {
        if (gen !== speakGen) return
        const pieceSlug = slugText(piece)
        const played = (pieceSlug && await playClipId(pieceSlug, rate, gen))
          || (pieceSlug && await playClipId('word-' + pieceSlug, rate, gen))
          || (pieceSlug && await playClipId('sight-' + pieceSlug, rate, gen))
          || (!!numberKey(piece) && await playClipId(numberKey(piece), rate, gen))
        if (!played) await speakBrowser(piece, rate)
      }
      return
    }
  }
  if (gen !== speakGen) return
  await speakBrowser(text, rate)
}

export function isSpeaking() { return speaking }

export async function sayClipOrText(clip: string, fallback: string, rate = 1) {
  const gen = beginSpeak()
  if (voiceMuted()) { lastSource = 'mute'; endSpeak(gen); return }
  if (await playClipId(clip, rate, gen)) { endSpeak(gen); return }
  if (gen !== speakGen) return
  await sayPlain(fallback, rate, gen)
  endSpeak(gen)
}

export async function sayWord(word: string, rate = 1) {
  const slug = slugText(word)
  await say(word, { clip: slug ? 'word-' + slug : undefined, rate })
}

export async function dictate(word: string, sentence?: string) {
  const gen = beginSpeak()
  if (voiceMuted()) { lastSource = 'mute'; endSpeak(gen); return }
  const slug = slugText(word)
  if (!(slug && await playClipId('word-' + slug, 1, gen))) await sayPlain(word, 1, gen)
  if (gen !== speakGen) return
  if (sentence) {
    await new Promise((r) => setTimeout(r, 400))
    if (gen !== speakGen) return
    const sentSlug = slugText(sentence)
    const sentAlt = slugAlt(sentence)
    const playedSentence = (sentSlug && await playClipId('sent-' + sentSlug, 1, gen))
      || (sentAlt && sentAlt !== sentSlug && await playClipId('sent-' + sentAlt, 1, gen))
      || await playClipId(sentence, 1, gen)
    if (!playedSentence) await sayPlain(sentence, 1, gen)
    if (gen !== speakGen) return
    await new Promise((r) => setTimeout(r, 400))
    if (gen !== speakGen) return
    if (!(slug && await playClipId('word-' + slug, 1, gen))) await sayPlain(word, 1, gen)
  }
  endSpeak(gen)
}

export function speechDebug() {
  return { lastClip, lastFallback, lastSource, speaking }
}
