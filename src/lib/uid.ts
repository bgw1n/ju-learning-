export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
}

export function shuffle<T>(list: T[]): T[] {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function dateKey(d = new Date()): string {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export function parseDate(key: string): Date {
  const p = String(key || '').split('-')
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]))
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() + n)
  return x
}

export function localDate(ts: string): string {
  const d = new Date(ts)
  if (isNaN(d.getTime())) return ''
  return dateKey(d)
}

export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || './'
  return base.replace(/\/?$/, '/') + path.replace(/^\//, '')
}
