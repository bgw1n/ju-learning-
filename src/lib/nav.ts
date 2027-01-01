import type { Role } from '../config'
import { currentRole } from './storage'

export const HOME: Record<Role, string> = {
  julianna: '/julianna',
  dorian: '/dorian',
  family: '/family',
  parent: '/parent',
}

export function homePath(role: Role | null = currentRole()): string {
  return role ? HOME[role] : '/'
}
