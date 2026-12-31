const DB = 'ju-recordings'
const STORE = 'clips'

export type ClipRec = {
  id: string
  blob: Blob
  type: string
  ts: string
  dur: number
  start: number
  end: number
  gain: number
}

function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE, { keyPath: 'id' })
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function allClips(): Promise<Record<string, ClipRec>> {
  try {
    const d = await db()
    const rows = await new Promise<ClipRec[]>((res, rej) => {
      const t = d.transaction(STORE, 'readonly')
      const s = t.objectStore(STORE)
      const r = s.getAll()
      r.onsuccess = () => res(r.result as ClipRec[])
      r.onerror = () => rej(r.error)
    })
    const out: Record<string, ClipRec> = {}
    rows.forEach((row) => { out[row.id] = row })
    return out
  } catch {
    return {}
  }
}

export async function getRecording(id: string): Promise<ClipRec | null> {
  const have = await allClips()
  return have[id] || null
}

export async function listRecordings(): Promise<Record<string, ClipRec>> {
  return allClips()
}

export async function saveRecording(rec: ClipRec) {
  const d = await db()
  await new Promise<void>((res, rej) => {
    const t = d.transaction(STORE, 'readwrite')
    t.objectStore(STORE).put(rec)
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}

export async function deleteRecording(id: string) {
  const d = await db()
  await new Promise<void>((res, rej) => {
    const t = d.transaction(STORE, 'readwrite')
    t.objectStore(STORE).delete(id)
    t.oncomplete = () => res()
    t.onerror = () => rej(t.error)
  })
}

export async function playRecording(id: string, rate = 1): Promise<boolean> {
  const rec = await getRecording(id)
  if (!rec) return false
  return new Promise((resolve) => {
    const url = URL.createObjectURL(rec.blob)
    const audio = new Audio()
    const finish = (ok: boolean) => {
      try { audio.pause() } catch { /* ignore */ }
      setTimeout(() => URL.revokeObjectURL(url), 500)
      resolve(ok)
    }
    audio.addEventListener('ended', () => finish(true))
    audio.addEventListener('error', () => finish(false))
    audio.src = url
    audio.playbackRate = rate
    audio.volume = Math.min(1, Math.max(0.05, rec.gain || 1))
    const go = () => {
      try { if (rec.start) audio.currentTime = rec.start } catch { /* ignore */ }
      audio.play().catch(() => finish(false))
    }
    if (rec.start && audio.readyState < 1) audio.addEventListener('loadedmetadata', go, { once: true })
    else go()
    if (rec.end && rec.end > rec.start) {
      const t = setInterval(() => {
        if (audio.currentTime >= rec.end) { clearInterval(t); finish(true) }
      }, 25)
    }
  })
}

function b64(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const f = new FileReader()
    f.onload = () => res(String(f.result).split(',')[1] || '')
    f.onerror = () => rej(f.error)
    f.readAsDataURL(blob)
  })
}

function unb64(s: string, type: string) {
  const bin = atob(s)
  const u = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
  return new Blob([u], { type: type || 'audio/webm' })
}

export async function exportRecordings() {
  const have = await allClips()
  return Promise.all(Object.values(have).sort((a, b) => a.id < b.id ? -1 : 1).map(async (r) => ({
    id: r.id, type: r.type, ts: r.ts, dur: r.dur, start: r.start, end: r.end, gain: r.gain, data: await b64(r.blob),
  })))
}

export async function importRecordings(list: unknown[]) {
  const have = await allClips()
  for (const x of list) {
    if (!x || typeof x !== 'object') continue
    const rec = x as { id?: string; data?: string; type?: string; ts?: string; dur?: number; start?: number; end?: number; gain?: number }
    if (!rec.id || !rec.data || !rec.ts) continue
    const cur = have[rec.id]
    if (cur && new Date(cur.ts) >= new Date(rec.ts)) continue
    try {
      const blob = unb64(rec.data, rec.type || 'audio/webm')
      await saveRecording({
        id: rec.id, blob, type: rec.type || blob.type, ts: rec.ts,
        dur: Number(rec.dur) || 0, start: Number(rec.start) || 0, end: Number(rec.end) || 0, gain: Number(rec.gain) || 1,
      })
    } catch { /* skip bad clip */ }
  }
}

export async function letterRecordingsReady(): Promise<boolean> {
  const have = await allClips()
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('').concat(['qu'])
  return letters.every((l) => have['sound-' + l])
}
