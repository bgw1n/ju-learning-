import { motion } from 'framer-motion'
import type { WorldId } from '../lib/rewards'
import { StopIcon } from './StopIcons'
import { TreasureChest } from './TreasureChest'

export type TrailStop = {
  id: string
  title: string
  detail: string
  icon: string
  state: 'done' | 'next' | 'locked' | 'open'
}

const VIEW_W = 1000
const VIEW_H = 760

const CENTER: [number, number][] = smooth([
  [500, 724],
  [575, 678],
  [655, 628],
  [700, 574],
  [640, 522],
  [500, 484],
  [360, 444],
  [310, 396],
  [370, 350],
  [520, 312],
  [655, 274],
  [690, 232],
  [600, 196],
  [500, 168],
  [470, 128],
  [500, 88],
  [500, 52],
])

const STOPS = [
  { x: 500, y: 628, scale: 1 },
  { x: 680, y: 548, scale: 0.9 },
  { x: 330, y: 418, scale: 0.82 },
  { x: 665, y: 318, scale: 0.74 },
  { x: 500, y: 228, scale: 0.66 },
]

const ROAD: Record<WorldId, { fill: string; edge: string; shine: string; dash: string }> = {
  whisperwood: { fill: '#e4bc74', edge: '#a87438', shine: '#fff3cf', dash: '#fff8e4' },
  volcano: { fill: '#d39a55', edge: '#7a4324', shine: '#ffe0b0', dash: '#fff1d2' },
  coral: { fill: '#f3e2bc', edge: '#c9a56a', shine: '#fffaf0', dash: '#ffffff' },
  starlight: { fill: '#d4c4ff', edge: '#7d5cff', shine: '#fff7ff', dash: '#ffe9a8' },
  arcade: { fill: '#49e7ff', edge: '#ff4fa3', shine: '#ffe566', dash: '#ffffff' },
}

function smooth(points: [number, number][]) {
  const out: [number, number][] = []
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    for (let s = 0; s < 6; s++) {
      const t = s / 6
      const t2 = t * t
      const t3 = t2 * t
      out.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ])
    }
  }
  out.push(points[points.length - 1])
  return out
}

function ribbon(points: [number, number][], widthAt: (t: number) => number) {
  const left: string[] = []
  const right: string[] = []
  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(points.length - 1, i + 1)]
    const dx = next[0] - prev[0]
    const dy = next[1] - prev[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const w = widthAt(i / (points.length - 1)) / 2
    left.push(`${(points[i][0] + nx * w).toFixed(1)},${(points[i][1] + ny * w).toFixed(1)}`)
    right.push(`${(points[i][0] - nx * w).toFixed(1)},${(points[i][1] - ny * w).toFixed(1)}`)
  }
  return `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`
}

const ROAD_FILL = ribbon(CENTER, (t) => 168 - t * 132)
const ROAD_EDGE = ribbon(CENTER, (t) => 188 - t * 146)
const CENTER_LINE = CENTER.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ')

export function QuestTrail({
  stops,
  chest,
  world = 'whisperwood',
  onStop,
  onChest,
}: {
  stops: TrailStop[]
  chest: 'locked' | 'next' | 'done'
  world?: WorldId
  onStop: (id: string, index: number) => void
  onChest: () => void
}) {
  const paint = ROAD[world]
  return (
    <div className="quest-stage" data-quest-trail data-road="scurve">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path d={ROAD_EDGE} fill="#00000033" transform="translate(0 8)" />
        <path d={ROAD_EDGE} fill={paint.edge} />
        <path d={ROAD_FILL} fill={paint.fill} />
        <path d={CENTER_LINE} fill="none" stroke={paint.shine} strokeWidth="10" strokeLinecap="round" opacity=".55" />
        <path d={CENTER_LINE} fill="none" stroke={paint.dash} strokeWidth="4" strokeLinecap="round" strokeDasharray="10 16" opacity=".9" />
      </svg>
      <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1">
        <TreasureChest world={world} state={chest} onClick={onChest} compact />
      </div>
      {stops.map((s, i) => {
        const pos = STOPS[i]
        return (
          <motion.button
            key={s.id}
            data-stop={s.id}
            data-state={s.state}
            className="stop-node"
            style={{
              left: (pos.x / VIEW_W) * 100 + '%',
              top: (pos.y / VIEW_H) * 100 + '%',
              ['--stop-scale' as string]: String(pos.scale),
            }}
            onClick={() => s.state !== 'locked' && onStop(s.id, i)}
          >
            <span className="stop-core">
              {s.state === 'next' && <span className="go-pill">GO!</span>}
              <span className={`medallion ${s.state}`}>
                <StopIcon id={s.id + ' ' + s.title} locked={s.state === 'locked'} />
              </span>
            </span>
            <span className="stop-copy">
              <span className="stop-title">{s.title}</span>
              <span className="stop-detail">{s.detail}</span>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
