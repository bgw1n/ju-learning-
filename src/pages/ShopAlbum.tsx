import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CARDS, SHOP_ITEMS, WORLD_COST, loadUiState, saveUiState, unlockWorld, type CardDef, type WorldId } from '../lib/rewards'
import { Celebration } from '../components/Celebration'
import { WORLDS } from '../worlds/worlds'
import { WorldScene } from '../worlds/WorldScene'
import { Mascot } from '../worlds/Mascots'
import { ChunkButton } from '../components/ChunkButton'
import { CollectibleCard } from '../components/CollectibleCard'
import { homePath } from '../lib/nav'
import { TopBar } from '../components/TopBar'

function HomeLink() {
  return <Link to={homePath()} className="chunk bg-white" data-home>Home</Link>
}

export function ShopPage() {
  const [ui, setUi] = useState(loadUiState())
  return (
    <div className="relative min-h-screen" data-screen="shop">
      <WorldScene world={ui.activeWorld} />
      <div className="relative z-10">
        <TopBar title="Shop" stars />
      </div>
      <div className="relative z-10 mx-auto w-[min(1100px,calc(100%-48px))] py-8">
        <HomeLink />
        <h1 className="mt-4 text-4xl font-bold text-white">Avatar & World Shop</h1>
        <p className="text-white">Stars: {ui.stars}. Cards are never sold here.</p>
        <div className="mt-6 grid grid-cols-4 gap-3">
          {SHOP_ITEMS.map((item) => {
            const owned = ui.avatar.owned.includes(item.id)
            const equipped = ui.avatar.character === item.id || ui.avatar.outfit === item.id || ui.avatar.hat === item.id || ui.avatar.pet === item.id
            return (
              <button key={item.id} className="chunk bg-white text-left" data-shop-item={item.id} data-owned={owned ? '1' : '0'} data-equipped={equipped ? '1' : '0'} onClick={() => {
                const s = loadUiState()
                if (s.avatar.owned.includes(item.id)) {
                  if (item.kind === 'character') s.avatar.character = item.id
                  if (item.kind === 'outfit') s.avatar.outfit = item.id
                  if (item.kind === 'hat') s.avatar.hat = item.id
                  if (item.kind === 'pet') s.avatar.pet = item.id
                } else if (s.stars >= item.cost) {
                  s.stars -= item.cost
                  s.avatar.owned.push(item.id)
                  if (item.kind === 'character') s.avatar.character = item.id
                  if (item.kind === 'outfit') s.avatar.outfit = item.id
                  if (item.kind === 'hat') s.avatar.hat = item.id
                  if (item.kind === 'pet') s.avatar.pet = item.id
                }
                saveUiState(s)
                setUi(loadUiState())
              }}>
                <div className="font-bold">{item.name}</div>
                <div>{equipped ? 'Wearing' : owned ? 'Owned · tap to wear' : item.cost + ' stars'}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function AlbumPage() {
  const ui = loadUiState()
  const [reveal, setReveal] = useState<CardDef | null>(null)
  const [world, setWorld] = useState<WorldId | 'all'>('all')
  const cards = useMemo(() => world === 'all' ? CARDS : CARDS.filter((c) => c.world === world), [world])
  return (
    <div className="relative min-h-screen" data-screen="album">
      <WorldScene world={ui.activeWorld} />
      <div className="relative z-10">
        <TopBar title="Cards" stars />
      </div>
      <div className="relative z-10 mx-auto w-[min(1100px,calc(100%-48px))] py-8">
        <HomeLink />
        <h1 className="mt-4 text-4xl font-bold text-white">Collectible Card Album</h1>
        <p className="text-white">Cards come from daily maps, treasure chests, and streaks.</p>
        <div className="mt-4 flex flex-wrap gap-2" data-album-filters>
          <ChunkButton tone={world === 'all' ? 'gold' : 'ghost'} onClick={() => setWorld('all')}>All</ChunkButton>
          {WORLDS.map((w) => (
            <ChunkButton key={w.id} tone={world === w.id ? 'gold' : 'ghost'} data-album-world={w.id} onClick={() => setWorld(w.id)}>{w.name}</ChunkButton>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-5 gap-4">
          {cards.map((c) => (
            <CollectibleCard key={c.id} card={c} owned={ui.cards.includes(c.id)} onClick={() => ui.cards.includes(c.id) && setReveal(c)} />
          ))}
        </div>
      </div>
      {reveal && <Celebration title="Card reveal!" mascot="fern" card={reveal} onClose={() => setReveal(null)} />}
    </div>
  )
}

export function WorldsPage() {
  const [ui, setUi] = useState(loadUiState())
  return (
    <div className="min-h-screen bg-[#102033]" data-screen="worlds">
      <TopBar title="Worlds" stars />
      <div className="mx-auto w-[min(1180px,calc(100%-48px))] px-2 py-6">
        <HomeLink />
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
    <div className="relative min-h-screen" data-screen="milestones">
      <WorldScene world={ui.activeWorld} />
      <div className="relative z-10">
        <TopBar title="Trophies" stars />
      </div>
      <div className="relative z-10 mx-auto w-[min(900px,calc(100%-48px))] py-8 text-white">
        <HomeLink />
        <h1 className="mt-4 text-4xl font-bold">Family Trophy Shelf</h1>
        {ui.milestones.length === 0 ? (
          <p className="mt-4 rounded-[20px] bg-white/90 p-5 font-semibold text-[#1d2433]">No trophies yet. Finish maps, chests, and streaks to fill this shelf.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {ui.milestones.map((m) => (
              <li key={m.id} className="rounded-[18px] bg-white/95 px-4 py-3 font-semibold text-[#1d2433]">{m.who}: {m.title}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
