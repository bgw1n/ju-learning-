import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mascot } from '../worlds/Mascots'
import { ChunkButton } from './ChunkButton'
import { CollectibleCard } from './CollectibleCard'
import type { CardDef } from '../lib/rewards'
import { say } from '../lib/speech'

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
  useEffect(() => {
    if (/mission done/i.test(title)) say('Mission done', { clip: 'prompt-mission-done' })
  }, [title])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" data-celebration>
      <div className="spotlight absolute inset-0" />
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 flex w-[min(680px,100%)] flex-col items-center rounded-[32px] bg-[#fff8ea]/95 px-8 py-6 shadow-2xl">
        <div className="flex items-center gap-4">
          <Mascot id={mascot} size={96} cheer />
          <h2 className="m-0 text-4xl font-bold text-[#1d2433]">{title}</h2>
        </div>
        {card && (
          <motion.div
            data-card-reveal={card.id}
            initial={{ rotateY: 90, scale: 0.8 }}
            animate={{ rotateY: 0, scale: 1 }}
            className="mt-4 drop-shadow-[0_0_24px_rgba(245,197,66,.85)]"
          >
            <CollectibleCard card={card} owned large />
          </motion.div>
        )}
        <div className="mt-6">
          <ChunkButton tone="green" className="px-8 py-3 text-xl" onClick={onClose}>Collect!</ChunkButton>
        </div>
      </motion.div>
      <Confetti />
    </div>
  )
}

function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 36 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-3 w-3 rounded-sm"
          style={{ left: (i * 37) % 100 + '%', background: ['#f5c542', '#3ecf6a', '#4aa3ff', '#ff6aa2', '#fff'][i % 5] }}
          initial={{ y: -20, opacity: 1 }}
          animate={{ y: 900, rotate: 240, opacity: 0.2 }}
          transition={{ duration: 2.2 + (i % 5) * 0.2, repeat: Infinity, delay: i * 0.05 }}
        />
      ))}
    </div>
  )
}
