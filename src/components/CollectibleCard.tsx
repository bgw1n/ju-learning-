import { CARDS, type CardDef } from '../lib/rewards'
import { CardArt } from './CardArt'

const FRAME: Record<CardDef['rarity'], string> = {
  common: 'card-common',
  rare: 'card-rare',
  epic: 'card-epic',
  legendary: 'card-legendary',
}

export function CollectibleCard({
  card,
  owned,
  large,
  onClick,
}: {
  card: CardDef
  owned: boolean
  large?: boolean
  onClick?: () => void
}) {
  const n = CARDS.findIndex((c) => c.id === card.id) + 1
  const num = String(n).padStart(2, '0') + ' / ' + String(CARDS.length).padStart(2, '0')
  return (
    <button
      type="button"
      data-card={card.id}
      data-owned={owned ? '1' : '0'}
      onClick={onClick}
      className={`collect-card ${FRAME[card.rarity]} ${owned ? 'owned' : 'locked'} ${large ? 'large' : ''}`}
    >
      <div className="card-art">
        <CardArt card={card} locked={!owned} />
      </div>
      <div className="card-meta">
        <div className="flex items-center justify-between gap-2">
          <span className={`rarity-pill ${card.rarity}`}>{owned ? card.rarity : 'mystery'}</span>
          <span className="text-[11px] font-bold opacity-80">#{num}</span>
        </div>
        <div className="card-title">{owned ? card.name : '???'}</div>
        <p className="card-blurb">{owned ? card.blurb : 'Keep playing to find this card.'}</p>
      </div>
    </button>
  )
}
