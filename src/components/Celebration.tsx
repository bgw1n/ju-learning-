import { motion } from 'framer-motion'
import { Mascot } from '../worlds/Mascots'
import { ChunkButton } from './ChunkButton'
import type { CardDef } from '../lib/rewards'

export function Celebration({
  title,
  mascot,
  card,
  onClose,
}: {
  title: string
  mascot: string
  card?: CardDef | null
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6" data-celebration>
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 w-[min(560px,100%)] rounded-[28px] bg-[#fff8ea] p-8 text-center shadow-2xl">
        <Mascot id={mascot} size={140} cheer />
        <h2 className="mt-2 text-3xl font-bold">{title}</h2>
        {card && (
          <motion.div
            data-card-reveal={card.id}
            initial={{ rotateY: 90 }}
            animate={{ rotateY: 0 }}
            className={`mx-auto mt-4 w-[220px] rounded-2xl border-4 p-4 ${card.rarity === 'legendary' ? 'holo border-[#f5c542]' : 'border-[#d7c7a4] bg-white'}`}
          >
            <div className="text-sm font-bold uppercase tracking-wide">{card.rarity}</div>
            <div className="mt-2 text-xl font-bold">{card.name}</div>
            <p className="mt-2 text-sm">{card.blurb}</p>
          </motion.div>
        )}
        <div className="mt-6">
          <ChunkButton tone="green" onClick={onClose}>Continue</ChunkButton>
        </div>
      </motion.div>
      <Confetti />
    </div>
  )
}

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-3 w-3 rounded-sm"
          style={{ left: (i * 37) % 100 + '%', background: ['#f5c542', '#3ecf6a', '#4aa3ff', '#ff6aa2'][i % 4] }}
          initial={{ y: -20, opacity: 1 }}
          animate={{ y: 900, rotate: 240, opacity: 0.2 }}
          transition={{ duration: 2.2 + (i % 5) * 0.2, repeat: Infinity, delay: i * 0.05 }}
        />
      ))}
    </div>
  )
}
