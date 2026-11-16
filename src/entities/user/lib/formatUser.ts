import type { UserDto } from '../model/types'

export function displayNameOf(user: Pick<UserDto, 'displayName' | 'username'>): string {
  return user.displayName?.trim() || user.username
}

export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join('')
    .toUpperCase()
}
