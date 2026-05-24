/**
 * Leaderboard persistence (localStorage only - no backend).
 *
 * Read/write are defensive: any storage failure or corrupt payload degrades to
 * an empty leaderboard rather than throwing.
 */
import type { GameOverReason } from '../game/types'
import { LEADERBOARD_SIZE } from '../game/constants'

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  rounds: number;
  bestStreak: number;
  reason: GameOverReason | null;
  /** ISO timestamp. */
  date: string;
}

export type NewScore = Omit<LeaderboardEntry, 'id' | 'date'>

const STORAGE_KEY = 'hbg.leaderboard.v1'

const safeStorage = (): Storage | null => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    return window.localStorage
  } catch {
    return null
  }
}

const makeId = (): string => {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

const isEntry = (value: unknown): value is LeaderboardEntry => {
  if (typeof value !== 'object' || value === null) return false
  const e = value as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.name === 'string' &&
    typeof e.score === 'number' &&
    typeof e.rounds === 'number' &&
    typeof e.bestStreak === 'number' &&
    typeof e.date === 'string'
  )
}

/** Sort by score (desc); ties broken by earlier date. */
const byRank = (a: LeaderboardEntry, b: LeaderboardEntry): number =>
  b.score - a.score || (a.date < b.date ? -1 : 1)

/** Identity used to dedupe entries by player: trimmed and case-insensitive. */
const nameKey = (name: string): string => name.trim().toLowerCase()

/** The board keeps a single entry per player; this finds a player's current one. */
const findByName = (entries: LeaderboardEntry[], name: string): LeaderboardEntry | undefined =>
  entries.find((e) => nameKey(e.name) === nameKey(name))

/** Load the top scores, sorted and capped. Never throws. */
export const loadLeaderboard = (): LeaderboardEntry[] => {
  const storage = safeStorage()
  if (!storage) return []
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isEntry).sort(byRank).slice(0, LEADERBOARD_SIZE)
  } catch {
    return []
  }
}

const saveLeaderboard = (entries: LeaderboardEntry[]): void => {
  const storage = safeStorage()
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, LEADERBOARD_SIZE)))
  } catch {
    /* ignore quota / serialization errors */
  }
}

/**
 * Would saving this score under `name` earn the player a top-N spot?
 *
 * The board keeps one entry per player, so a score only qualifies if it beats
 * that player's own existing entry (when they have one), or otherwise makes the
 * top-N the usual way. Scores of 0 or less never qualify.
 */
export const qualifies = (
  score: number,
  name: string,
  entries: LeaderboardEntry[] = loadLeaderboard(),
): boolean => {
  if (score <= 0) return false
  const existing = findByName(entries, name)
  if (existing) return score > existing.score
  if (entries.length < LEADERBOARD_SIZE) return true
  return score > entries[entries.length - 1].score
}

/**
 * Persist a new score and return the updated, capped leaderboard plus the
 * stored entry.
 *
 * One entry per player (matched by trimmed, case-insensitive name): if the
 * player already has an entry, it is replaced only when the new score is
 * higher; an equal-or-lower score leaves the board untouched.
 */
export const addScore = (
  score: NewScore,
  entries: LeaderboardEntry[] = loadLeaderboard(),
): { entries: LeaderboardEntry[]; entry: LeaderboardEntry } => {
  const entry: LeaderboardEntry = { ...score, id: makeId(), date: new Date().toISOString() }
  const existing = findByName(entries, entry.name)

  let merged: LeaderboardEntry[]
  let stored: LeaderboardEntry
  if (existing && entry.score <= existing.score) {
    // The player's current entry is already as good or better: keep it.
    merged = entries
    stored = existing
  } else {
    merged = [...(existing ? entries.filter((e) => e !== existing) : entries), entry]
    stored = entry
  }

  const next = merged.sort(byRank).slice(0, LEADERBOARD_SIZE)
  saveLeaderboard(next)
  return { entries: next, entry: stored }
}

/** Remove all stored scores (used by tests and a potential "reset" affordance). */
export const clearLeaderboard = (): void => {
  const storage = safeStorage()
  try {
    storage?.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}
