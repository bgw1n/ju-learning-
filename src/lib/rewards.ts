import { V2_KEYS } from '../config'
import { readJson, writeJson } from './json'
import { dateKey } from './uid'

export type WorldId = 'whisperwood' | 'volcano' | 'coral' | 'starlight' | 'arcade'
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'

export type CardDef = {
  id: string
  name: string
  world: WorldId
  rarity: Rarity
  blurb: string
}

export type AvatarState = {
  character: string
  outfit: string
  hat: string
  pet: string
  owned: string[]
}

export type UiState = {
  unlockedWorlds: WorldId[]
  activeWorld: WorldId
  stars: number
  avatar: AvatarState
  cards: string[]
  quest: Record<string, { stops: { id: string; done: boolean; right: number; total: number }[]; chest: boolean; freePlay: boolean }>
  milestones: { id: string; title: string; ts: string; who: string }[]
  streak: { julianna: number; dorian: number; family: number; last: Record<string, string> }
  settings: { mute: boolean; muteJulianna: boolean; muteDorian: boolean }
}

export const WORLD_COST: Record<WorldId, number> = {
  whisperwood: 0,
  volcano: 80,
  coral: 120,
  starlight: 160,
  arcade: 200,
}

export const CARDS: CardDef[] = [
  { id: 'fern-fox', name: 'Fern the Fox', world: 'whisperwood', rarity: 'legendary', blurb: 'Keeper of Whisperwood Hollow.' },
  { id: 'lantern-owl', name: 'Lantern Owl', world: 'whisperwood', rarity: 'rare', blurb: 'Lights the mushroom path.' },
  { id: 'creek-frog', name: 'Creek Frog', world: 'whisperwood', rarity: 'common', blurb: 'Sits on the footbridge rail.' },
  { id: 'firefly-jar', name: 'Firefly Jar', world: 'whisperwood', rarity: 'epic', blurb: 'A jar of evening sparks.' },
  { id: 'tripp-tops', name: 'Tripp the Triceratops', world: 'volcano', rarity: 'legendary', blurb: 'Baby dino of the canyon.' },
  { id: 'amber-egg', name: 'Amber Egg', world: 'volcano', rarity: 'epic', blurb: 'Warm from the lava vein.' },
  { id: 'fern-frond', name: 'Giant Fern', world: 'volcano', rarity: 'common', blurb: 'Shade for fossil steps.' },
  { id: 'sky-ptero', name: 'Gliding Pterodactyl', world: 'volcano', rarity: 'rare', blurb: 'Rides the sunset wind.' },
  { id: 'pip-otter', name: 'Pip the Sea Otter', world: 'coral', rarity: 'legendary', blurb: 'Floats the sunbeam reef.' },
  { id: 'pearl-shell', name: 'Pearl Shell', world: 'coral', rarity: 'rare', blurb: 'A stop on the kelp trail.' },
  { id: 'bubble-wand', name: 'Bubble Wand', world: 'coral', rarity: 'common', blurb: 'Rising reef bubbles.' },
  { id: 'pirate-map', name: 'Sunken Map', world: 'coral', rarity: 'epic', blurb: 'From the pirate ship hold.' },
  { id: 'luna-dragon', name: 'Luna the Spark Dragon', world: 'starlight', rarity: 'legendary', blurb: 'Guards the cloud castle.' },
  { id: 'rune-stone', name: 'Rune Stone', world: 'starlight', rarity: 'rare', blurb: 'Glows on the sky bridge.' },
  { id: 'star-crumb', name: 'Shooting Star', world: 'starlight', rarity: 'common', blurb: 'A wish across velvet night.' },
  { id: 'crown-chest', name: 'Royal Crown', world: 'starlight', rarity: 'epic', blurb: 'Treasure of the citadel.' },
  { id: 'pixel-bot', name: 'Pixel the Bot', world: 'arcade', rarity: 'legendary', blurb: 'High-score buddy.' },
  { id: 'neon-coin', name: 'Neon Coin', world: 'arcade', rarity: 'common', blurb: 'Insert to start.' },
  { id: 'power-up', name: 'Power-Up', world: 'arcade', rarity: 'rare', blurb: 'A glowing cabinet prize.' },
  { id: 'gold-score', name: 'Gold High Score', world: 'arcade', rarity: 'epic', blurb: 'Mystery chest jackpot.' },
]

export const SHOP_ITEMS = [
  { id: 'char-fern', kind: 'character', name: 'Fern look', cost: 40 },
  { id: 'char-tripp', kind: 'character', name: 'Tripp look', cost: 40 },
  { id: 'char-pip', kind: 'character', name: 'Pip look', cost: 40 },
  { id: 'char-luna', kind: 'character', name: 'Luna look', cost: 50 },
  { id: 'char-pixel', kind: 'character', name: 'Pixel look', cost: 50 },
  { id: 'outfit-leaf', kind: 'outfit', name: 'Leaf cape', cost: 25 },
  { id: 'outfit-reef', kind: 'outfit', name: 'Reef vest', cost: 25 },
  { id: 'outfit-neon', kind: 'outfit', name: 'Neon jacket', cost: 30 },
  { id: 'hat-acorn', kind: 'hat', name: 'Acorn cap', cost: 15 },
  { id: 'hat-crown', kind: 'hat', name: 'Tiny crown', cost: 35 },
  { id: 'hat-visor', kind: 'hat', name: 'Pixel visor', cost: 30 },
  { id: 'pet-firefly', kind: 'pet', name: 'Firefly pal', cost: 45 },
  { id: 'pet-bubble', kind: 'pet', name: 'Bubble buddy', cost: 45 },
  { id: 'pet-spark', kind: 'pet', name: 'Spark sprite', cost: 55 },
]

export function defaultUiState(): UiState {
  return {
    unlockedWorlds: ['whisperwood'],
    activeWorld: 'whisperwood',
    stars: 20,
    avatar: { character: 'char-fern', outfit: 'outfit-leaf', hat: 'hat-acorn', pet: '', owned: ['char-fern', 'outfit-leaf', 'hat-acorn'] },
    cards: [],
    quest: {},
    milestones: [],
    streak: { julianna: 0, dorian: 0, family: 0, last: {} },
    settings: { mute: false, muteJulianna: false, muteDorian: false },
  }
}

export function loadUiState(): UiState {
  const worlds = readJson<Partial<UiState> | null>(V2_KEYS.worlds, null)
  const stars = readJson<{ stars?: number } | null>(V2_KEYS.stars, null)
  const avatar = readJson<AvatarState | null>(V2_KEYS.avatar, null)
  const cards = readJson<string[] | null>(V2_KEYS.cards, null)
  const quest = readJson<UiState['quest'] | null>(V2_KEYS.quest, null)
  const milestones = readJson<UiState['milestones'] | null>(V2_KEYS.milestones, null)
  const settings = readJson<UiState['settings'] | null>(V2_KEYS.settings, null)
  const base = defaultUiState()
  if (!worlds && stars == null && !avatar && !cards) return base
  return {
    ...base,
    ...(worlds || {}),
    stars: typeof stars?.stars === 'number' ? stars.stars : (typeof (worlds as UiState | null)?.stars === 'number' ? (worlds as UiState).stars : base.stars),
    avatar: avatar || worlds?.avatar || base.avatar,
    cards: cards || worlds?.cards || base.cards,
    quest: quest || worlds?.quest || base.quest,
    milestones: milestones || worlds?.milestones || base.milestones,
    settings: settings || worlds?.settings || base.settings,
    unlockedWorlds: (worlds?.unlockedWorlds as WorldId[]) || base.unlockedWorlds,
    activeWorld: (worlds?.activeWorld as WorldId) || base.activeWorld,
    streak: worlds?.streak || base.streak,
  }
}

export function saveUiState(state: UiState) {
  writeJson(V2_KEYS.worlds, {
    unlockedWorlds: state.unlockedWorlds,
    activeWorld: state.activeWorld,
    streak: state.streak,
  })
  writeJson(V2_KEYS.stars, { stars: state.stars })
  writeJson(V2_KEYS.avatar, state.avatar)
  writeJson(V2_KEYS.cards, state.cards)
  writeJson(V2_KEYS.quest, state.quest)
  writeJson(V2_KEYS.milestones, state.milestones)
  writeJson(V2_KEYS.settings, state.settings)
}

export function addStars(n: number): UiState {
  const s = loadUiState()
  s.stars = Math.max(0, s.stars + n)
  saveUiState(s)
  return s
}

export function spendStars(n: number): boolean {
  const s = loadUiState()
  if (s.stars < n) return false
  s.stars -= n
  saveUiState(s)
  return true
}

export function unlockWorld(id: WorldId): boolean {
  const s = loadUiState()
  if (s.unlockedWorlds.includes(id)) {
    s.activeWorld = id
    saveUiState(s)
    return true
  }
  const cost = WORLD_COST[id]
  if (s.stars < cost) return false
  s.stars -= cost
  s.unlockedWorlds.push(id)
  s.activeWorld = id
  saveUiState(s)
  return true
}

export function grantCard(source: 'map' | 'chest' | 'streak'): CardDef | null {
  const s = loadUiState()
  const pool = CARDS.filter((c) => !s.cards.includes(c.id))
  if (!pool.length) return CARDS[Math.floor(Math.random() * CARDS.length)]
  const weights: Record<Rarity, number> = source === 'chest'
    ? { common: 4, rare: 3, epic: 2, legendary: 1 }
    : source === 'streak'
      ? { common: 3, rare: 3, epic: 2, legendary: 1 }
      : { common: 6, rare: 3, epic: 1, legendary: 0 }
  const bag: CardDef[] = []
  pool.forEach((c) => { for (let i = 0; i < weights[c.rarity]; i++) bag.push(c) })
  const pick = (bag.length ? bag : pool)[Math.floor(Math.random() * (bag.length ? bag.length : pool.length))]
  s.cards.push(pick.id)
  saveUiState(s)
  return pick
}

export function addMilestone(title: string, who: string) {
  const s = loadUiState()
  s.milestones.unshift({ id: Date.now().toString(36), title, ts: new Date().toISOString(), who })
  s.milestones = s.milestones.slice(0, 40)
  saveUiState(s)
}

export function bumpStreak(who: 'julianna' | 'dorian' | 'family') {
  const s = loadUiState()
  const today = dateKey()
  const last = s.streak.last[who]
  if (last === today) return s
  const y = new Date()
  y.setDate(y.getDate() - 1)
  const yk = dateKey(y)
  s.streak[who] = last === yk ? s.streak[who] + 1 : 1
  s.streak.last[who] = today
  saveUiState(s)
  if (s.streak[who] > 0 && s.streak[who] % 3 === 0) grantCard('streak')
  return s
}
