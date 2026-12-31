import { motion } from 'framer-motion'
import { ChunkButton } from './ChunkButton'

export type TrailStop = {
  id: string
  title: string
  detail: string
  icon: string
  state: 'done' | 'next' | 'locked' | 'open'
}

const POS = [
  { x: 18, y: 62 },
  { x: 34, y: 48 },
  { x: 50, y: 58 },
  { x: 66, y: 42 },
  { x: 80, y: 54 },
]

export function QuestTrail({
  stops,
  chest,
  onStop,
  onChest,
}: {
  stops: TrailStop[]
  chest: 'locked' | 'next' | 'done'
  onStop: (id: string, index: number) => void
  onChest: () => void
}) {
  return (
    <div className="relative mx-auto h-[520px] w-full max-w-[1100px]" data-quest-trail>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M18 62 C 26 50, 30 46, 34 48 S 46 62, 50 58 S 62 40, 66 42 S 76 56, 80 54 S 88 62, 90 68" fill="none" stroke="#ffe08a" strokeWidth="1.6" strokeDasharray="2 1.4" />
      </svg>
      {stops.map((s, i) => (
        <motion.button
          key={s.id}
          data-stop={s.id}
          data-state={s.state}
          className="absolute flex w-[132px] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
          style={{ left: POS[i].x + '%', top: POS[i].y + '%' }}
          onClick={() => s.state !== 'locked' && onStop(s.id, i)}
          animate={{ y: 0 }}
        >
          <span className={`flex h-[84px] w-[84px] items-center justify-center rounded-full text-3xl shadow-[0_8px_0_rgba(0,0,0,.25)] ${s.state === 'locked' ? 'bg-slate-500' : s.state === 'done' ? 'bg-[#3ecf6a]' : 'bg-[#f5c542]'}`}>
            {s.state === 'locked' ? '🔒' : s.icon}
          </span>
          <span className="mt-2 rounded-full bg-black/45 px-3 py-1 text-sm font-bold text-white">{s.title}</span>
          <span className="mt-1 text-xs text-white/90">{s.detail}</span>
          {s.state === 'next' && <span className="mt-1 rounded-full bg-[#3ecf6a] px-2 py-0.5 text-xs font-bold text-[#083016]">Go!</span>}
        </motion.button>
      ))}
      <div className="absolute bottom-4 right-8 flex flex-col items-center">
        <ChunkButton tone={chest === 'locked' ? 'ghost' : 'gold'} data-chest={chest} disabled={chest === 'locked'} onClick={onChest}>
          {chest === 'done' ? 'Chest opened' : 'Treasure chest'}
        </ChunkButton>
      </div>
    </div>
  )
}
