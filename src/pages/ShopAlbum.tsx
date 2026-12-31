import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CARDS, SHOP_ITEMS, WORLD_COST, loadUiState, saveUiState, unlockWorld, type CardDef, type WorldId } from '../lib/rewards'
import { Celebration } from '../components/Celebration'
import { WORLDS } from '../worlds/worlds'
import { WorldScene } from '../worlds/WorldScene'
import { Mascot } from '../worlds/Mascots'
import { ChunkButton } from '../components/ChunkButton'

export function ShopPage() {
  const [ui, setUi] = useState(loadUiState())
  return (
    <div className="relative min-h-screen" data-screen="shop">
      <WorldScene world={ui.activeWorld} />
      <div className="relative z-10 mx-auto w-[min(1100px,calc(100%-48px))] py-8">
        <Link to="/" className="chunk bg-white">Home</Link>
        <h1 className="mt-4 text-4xl font-bold text-white">Avatar & World Shop</h1>
        <p className="text-white">Stars: {ui.stars}. Cards are never sold here.</p>
        <div className="mt-6 grid grid-cols-4 gap-3">
          {SHOP_ITEMS.map((item) => (
            <button key={item.id} className="chunk bg-white text-left" data-shop-item={item.id} onClick={() => {
              const s = loadUiState()
              if (s.avatar.owned.includes(item.id)) {
                if (item.kind === 'character') s.avatar.character = item.id
                if (item.kind === 'outfit') s.avatar.outfit = item.id
                if (item.kind === 'hat') s.avatar.hat = item.id
                if (item.kind === 'pet') s.avatar.pet = item.id
              } else if (s.stars >= item.cost) {
                s.stars -= item.cost
                s.avatar.owned.push(item.id)
              }
              saveUiState(s)
              setUi(loadUiState())
            }}>
              <div className="font-bold">{item.name}</div>
              <div>{ui.avatar.owned.includes(item.id) ? 'Owned' : item.cost + ' stars'}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AlbumPage() {
  const ui = loadUiState()
  const [reveal, setReveal] = useState<CardDef | null>(null)
  return (
    <div className="relative min-h-screen" data-screen="album">
      <WorldScene world={ui.activeWorld} />
      <div className="relative z-10 mx-auto w-[min(1100px,calc(100%-48px))] py-8">
        <Link to="/" className="chunk bg-white">Home</Link>
        <h1 className="mt-4 text-4xl font-bold text-white">Collectible Card Album</h1>
        <p className="text-white">Cards come from daily maps, treasure chests, and streaks.</p>
        <div className="mt-6 grid grid-cols-5 gap-3">
          {CARDS.map((c) => {
            const owned = ui.cards.includes(c.id)
            return (
              <button key={c.id} data-card={c.id} data-owned={owned ? '1' : '0'} className={`rounded-2xl border-4 p-3 text-left ${c.rarity === 'legendary' && owned ? 'holo border-[#f5c542]' : 'border-white/40 bg-white/90'}`} onClick={() => owned && setReveal(c)}>
                <div className="text-xs font-bold uppercase">{c.rarity}</div>
                <div className="font-bold">{owned ? c.name : '???'}</div>
                <div className="text-sm">{owned ? c.blurb : 'Keep playing to find this card.'}</div>
              </button>
            )
          })}
        </div>
      </div>
      {reveal && <Celebration title="Card reveal!" mascot="fern" card={reveal} onClose={() => setReveal(null)} />}
    </div>
  )
}

export function WorldsPage() {
  const [ui, setUi] = useState(loadUiState())
  return (
    <div className="min-h-screen bg-[#102033] px-8 py-8" data-screen="worlds">
      <div className="mx-auto w-[min(1180px,100%)]">
        <Link to="/" className="chunk bg-white">Home</Link>
        <h1 className="mt-4 text-4xl font-bold text-white">Five Storybook Worlds</h1>
        <div className="mt-6 grid grid-cols-1 gap-6">
          {WORLDS.map((w) => (
            <div key={w.id} className="relative h-[220px] overflow-hidden rounded-[24px]" data-world-preview={w.id}>
              <WorldScene world={w.id} />
              <div className="relative z-10 flex h-full items-center justify-between px-6">
                <div className="flex items-center gap-4">
                  <Mascot id={w.mascot} size={90} />
                  <div>
                    <div className="text-3xl font-bold text-white">{w.name}</div>
                    <div className="text-white">{w.mascotName} · {w.blurb}</div>
                  </div>
                </div>
                <ChunkButton tone="gold" data-world-pick={w.id} onClick={() => { unlockWorld(w.id as WorldId); setUi(loadUiState()) }}>
                  {ui.unlockedWorlds.includes(w.id) ? (ui.activeWorld === w.id ? 'Playing here' : 'Switch') : 'Unlock ' + WORLD_COST[w.id] + ' stars'}
                </ChunkButton>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MilestonesPage() {
  const ui = loadUiState()
  return (
    <div className="min-h-screen bg-[#102033] p-8 text-white" data-screen="milestones">
      <Link to="/" className="chunk bg-white text-[#1d2433]">Home</Link>
      <h1>Family Trophy Shelf</h1>
      <ul>{ui.milestones.map((m) => <li key={m.id}>{m.who}: {m.title}</li>)}</ul>
    </div>
  )
}
