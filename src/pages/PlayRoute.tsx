import { useParams, useSearchParams } from 'react-router-dom'
import { KinderPlay } from '../games/KinderPlay'
import { SpellingPlay } from '../games/SpellingPlay'
import { MathPlay } from '../games/MathPlay'
import { ReadingPlay } from '../games/ReadingPlay'

export function JuliannaPlay() {
  const { game } = useParams()
  const [params] = useSearchParams()
  const slot = params.get('slot') || undefined
  if (game === 'flash') return <MathPlay mode="flash" slot={slot} />
  if (game === 'multiply') return <MathPlay mode="multiply" slot={slot} />
  if (game === 'reading') return <ReadingPlay slot={slot} />
  return <SpellingPlay game={game || 'unscramble'} slot={slot} />
}

export function DorianPlay() {
  const { activity } = useParams()
  return <KinderPlay activity={activity || 'warmup'} />
}
