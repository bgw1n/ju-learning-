import type { WorldId } from '../lib/rewards'

export type WorldTheme = {
  id: WorldId
  name: string
  mascot: string
  mascotName: string
  sky: [string, string]
  accent: string
  trail: string
  chest: string
  blurb: string
}

export const WORLDS: WorldTheme[] = [
  { id: 'whisperwood', name: 'Whisperwood Hollow', mascot: 'fern', mascotName: 'Fern the Fox', sky: ['#1b2a4a', '#f0b36a'], accent: '#7dce82', trail: '#ffe08a', chest: 'Hollow-oak chest', blurb: 'Enchanted forest and woodland animals' },
  { id: 'volcano', name: 'Volcano Valley', mascot: 'tripp', mascotName: 'Tripp the Baby Triceratops', sky: ['#3a1848', '#ff8a3d'], accent: '#ffb347', trail: '#ffd36a', chest: 'Amber dino-egg chest', blurb: 'Dinosaurs and prehistoric jungle' },
  { id: 'coral', name: 'Coral Kingdom', mascot: 'pip', mascotName: 'Pip the Sea Otter', sky: ['#063a5c', '#4fd2c8'], accent: '#7ee0d6', trail: '#ffe9a0', chest: 'Barnacle treasure chest', blurb: 'Ocean and sea creatures' },
  { id: 'starlight', name: 'Starlight Citadel', mascot: 'luna', mascotName: 'Luna the Spark Dragon', sky: ['#120b2e', '#4b2a86'], accent: '#d7b4ff', trail: '#f7d6ff', chest: 'Royal crown chest', blurb: 'Magic castle and fantasy' },
  { id: 'arcade', name: 'Turbo Pixel Arcade', mascot: 'pixel', mascotName: 'Pixel the Bot', sky: ['#1a0533', '#ff4fa3'], accent: '#5cf2ff', trail: '#ffe566', chest: 'Golden High-Score chest', blurb: 'Arcade and pixel neon' },
]

export function worldById(id: WorldId) {
  return WORLDS.find((w) => w.id === id) || WORLDS[0]
}
