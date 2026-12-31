import { Mascot } from '../worlds/Mascots'

export function MapHero({
  mascot,
  name,
  title,
  line,
}: {
  mascot: string
  name: string
  title: string
  line: string
}) {
  return (
    <div className="flex items-end gap-3" data-map-hero>
      <div className="shrink-0 drop-shadow-xl">
        <Mascot id={mascot} size={104} cheer />
      </div>
      <div className="speech-bubble mb-2">
        <div className="text-xs font-bold uppercase tracking-wide text-[#8a5a32]">{name}</div>
        <h2 className="m-0 text-2xl font-bold text-[#1d2433]">{title}</h2>
        <p className="m-0 mt-1 text-sm font-semibold text-[#3d4a63]">{line}</p>
      </div>
    </div>
  )
}
