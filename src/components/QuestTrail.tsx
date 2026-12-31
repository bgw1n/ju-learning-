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

const POS = [
  { x: 16, y: 58 },
  { x: 33, y: 42 },
  { x: 50, y: 54 },
  { x: 67, y: 38 },
  { x: 82, y: 50 },
]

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
  return (
    <div className="relative mx-auto h-[500px] w-full max-w-[1100px]" data-quest-trail>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M16 58 C 24 46, 28 40, 33 42 S 46 58, 50 54 S 62 36, 67 38 S 76 52, 82 50 S 90 62, 92 70" fill="none" stroke="#00000044" strokeWidth="6.4" strokeLinecap="round" />
        <path d="M16 58 C 24 46, 28 40, 33 42 S 46 58, 50 54 S 62 36, 67 38 S 76 52, 82 50 S 90 62, 92 70" fill="none" stroke="#f5c542" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M16 58 C 24 46, 28 40, 33 42 S 46 58, 50 54 S 62 36, 67 38 S 76 52, 82 50 S 90 62, 92 70" fill="none" stroke="#fff4c2" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="1.4 2.2" />
      </svg>
      {stops.map((s, i) => (
        <motion.button
          key={s.id}
          data-stop={s.id}
          data-state={s.state}
          className="absolute flex w-[148px] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
          style={{ left: POS[i].x + '%', top: POS[i].y + '%' }}
          onClick={() => s.state !== 'locked' && onStop(s.id, i)}
          animate={{ y: 0 }}
        >
          {s.state === 'next' && <span className="go-pill">GO!</span>}
          <span className={`medallion ${s.state}`}>
            <StopIcon id={s.id + ' ' + s.title} locked={s.state === 'locked'} />
          </span>
          <span className="mt-2 rounded-full bg-black/50 px-3 py-1 text-sm font-bold text-white shadow">{s.title}</span>
          <span className="mt-1 max-w-[140px] text-center text-xs font-semibold text-white/95 drop-shadow">{s.detail}</span>
        </motion.button>
      ))}
      <div className="absolute bottom-2 right-4">
        <TreasureChest world={world} state={chest} onClick={onChest} />
      </div>
    </div>
  )
}
