import { asset } from './uid'
import { playRecording } from './recordings'
import { storage } from './storage'

type ElManifest = Record<string, string>
type ClipManifest = { clips?: Record<string, { file: string }> }

let elManifest: ElManifest | null = null
let kinderManifest: ClipManifest | null = null
let round2Manifest: ClipManifest | null = null
let speaking = false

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

function playUrl(url: string, rate = 1): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = new Audio(url)
    audio.playbackRate = rate
    audio.onended = () => resolve(true)
    audio.onerror = () => resolve(false)
    audio.play().catch(() => resolve(false))
  })
}

async function playClipId(id: string, rate = 1): Promise<boolean> {
  if (await playRecording(id, rate < 0.8 ? 0.75 : rate)) return true
  await loadManifests()
  const el = elManifest?.[id]
  if (el && await playUrl(asset(el), rate)) return true
  const k = kinderManifest?.clips?.[id]
  if (k && await playUrl(asset('audio/kinder/' + k.file), rate)) return true
  const r = round2Manifest?.clips?.[id]
  if (r && await playUrl(asset('audio/round2/' + r.file), rate)) return true
  return false
}

export function stopSpeech() {
  speaking = false
  try { speechSynthesis.cancel() } catch { /* ignore */ }
}

export async function say(text: string, opts?: { rate?: number; clip?: string }): Promise<void> {
  speaking = true
  const rate = opts?.rate || 1
  if (opts?.clip && await playClipId(opts.clip, rate)) { speaking = false; return }
  const marker = text.match(/^\{\{([a-z]+):([^|}]+)\|([^}]*)\}\}$/)
  if (marker) {
    const kind = marker[1], id = marker[2], fallback = marker[3]
    const clip = kind === 's' ? 'sound-' + id : kind === 'w' ? 'word-' + id : kind === 'g' ? 'sight-' + id : kind === 'n' ? 'num-' + id : id
    if (await playClipId(clip, rate)) { speaking = false; return }
    await speakBrowser(fallback, rate)
    speaking = false
    return
  }
  const clipGuess = text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  if (await playClipId(clipGuess, rate)) { speaking = false; return }
  await speakBrowser(text, rate)
  speaking = false
}

export function isSpeaking() { return speaking }

export async function sayClipOrText(clip: string, fallback: string, rate = 1) {
  if (await playClipId(clip, rate)) return
  await speakBrowser(fallback, rate)
}
