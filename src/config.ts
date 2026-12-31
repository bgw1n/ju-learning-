export type Role = 'julianna' | 'dorian' | 'family' | 'parent'

export const PINS: Record<Role, string> = {
  julianna: '0518',
  dorian: '1357',
  family: '2468',
  parent: '1821',
}

export const PROFILES: { id: Role; name: string; blurb: string }[] = [
  { id: 'julianna', name: 'Julianna', blurb: '3rd grade quests' },
  { id: 'dorian', name: 'Dorian', blurb: 'Kindergarten adventure' },
  { id: 'family', name: 'Family', blurb: 'Money & Economics' },
  { id: 'parent', name: 'Grown-Up', blurb: 'Dashboard' },
]

export const ROLE_KEY = 'ju_role'
export const WEEK_KEY = 'ju_week'
export const VOICE_KEY = 'ju_voice_v1'
export const BACKUP_KEY = 'ju_lastbackup_v1'
export const EMAIL_KEY = 'ju_backup_email_v1'

export const V2_KEYS = {
  snapshot: 'ju_ui_v2_legacy_snapshot',
  worlds: 'ju_ui_v2_worlds',
  stars: 'ju_ui_v2_stars',
  avatar: 'ju_ui_v2_avatar',
  cards: 'ju_ui_v2_cards',
  quest: 'ju_ui_v2_quest',
  milestones: 'ju_ui_v2_milestones',
  settings: 'ju_ui_v2_settings',
  market: 'ju_ui_v2_market',
} as const

export const LEGACY_PREFIXES = ['ju_']
