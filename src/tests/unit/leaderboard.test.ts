import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addScore,
  clearLeaderboard,
  loadLeaderboard,
  qualifies,
} from '@/lib/storage/leaderboard'
import { LEADERBOARD_SIZE } from '@/lib/game'

const STORAGE_KEY = 'hbg.leaderboard.v1'

beforeEach(() => {
  clearLeaderboard()
})

/** Build a full board of decreasing scores, top score = `top`. */
const fillBoard = () => {
  for (let i = 0; i < LEADERBOARD_SIZE; i++) {
    addScore({ name: `P${i}`, score: 100 - i * 10, rounds: 1, bestStreak: 1, reason: null })
  }
}

describe('leaderboard storage', () => {
  it('returns an empty list when nothing is stored', () => {
    expect(loadLeaderboard()).toEqual([])
  })

  it('returns an empty list for corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadLeaderboard()).toEqual([])
  })

  it('returns an empty list when the payload is not an array', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nope: true }))
    expect(loadLeaderboard()).toEqual([])
  })

  it('drops malformed entries but keeps valid ones', () => {
    const valid = { id: 'a', name: 'Real', score: 42, rounds: 3, bestStreak: 2, reason: null, date: '2026-01-01' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([valid, { score: 'bad' }, null, 7]))
    const loaded = loadLeaderboard()
    expect(loaded).toHaveLength(1)
    expect(loaded[0]).toMatchObject({ name: 'Real', score: 42 })
  })

  it('breaks score ties by earliest date', () => {
    const mk = (id: string, date: string) => ({
      id,
      name: id,
      score: 50,
      rounds: 1,
      bestStreak: 1,
      reason: null,
      date,
    })
    // Stored out of date order; equal scores must come out earliest-first.
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([mk('b', '2026-03-02'), mk('a', '2026-03-01'), mk('c', '2026-03-03')]),
    )
    expect(loadLeaderboard().map((e) => e.id)).toEqual(['a', 'b', 'c'])
  })

  it('sorts by score desc and caps the board at LEADERBOARD_SIZE', () => {
    for (let i = 0; i < LEADERBOARD_SIZE + 3; i++) {
      addScore({ name: `P${i}`, score: i * 5, rounds: 1, bestStreak: 1, reason: null })
    }
    const board = loadLeaderboard()
    expect(board).toHaveLength(LEADERBOARD_SIZE)
    expect(board[0].score).toBeGreaterThanOrEqual(board[board.length - 1].score)
  })

  it('qualifies any positive score while the board has space', () => {
    expect(qualifies(1, 'Newcomer')).toBe(true)
    expect(qualifies(0, 'Newcomer')).toBe(false)
    expect(qualifies(-5, 'Newcomer')).toBe(false)
  })

  it('only qualifies scores above the lowest entry once the board is full', () => {
    fillBoard() // names P0..P4, lowest score = 60
    expect(qualifies(61, 'Newcomer')).toBe(true)
    expect(qualifies(60, 'Newcomer')).toBe(false)
    expect(qualifies(10, 'Newcomer')).toBe(false)
  })

  it('clears all stored scores', () => {
    addScore({ name: 'Temp', score: 30, rounds: 1, bestStreak: 1, reason: null })
    expect(loadLeaderboard()).toHaveLength(1)
    clearLeaderboard()
    expect(loadLeaderboard()).toHaveLength(0)
  })
})

describe('leaderboard storage - one entry per nickname (keep best)', () => {
  it('replaces a player entry only when the new score is higher', () => {
    addScore({ name: 'Daniel', score: 100, rounds: 4, bestStreak: 2, reason: null })
    addScore({ name: 'Daniel', score: 150, rounds: 7, bestStreak: 5, reason: null })

    const board = loadLeaderboard()
    expect(board).toHaveLength(1)
    expect(board[0]).toMatchObject({ name: 'Daniel', score: 150, rounds: 7 })
  })

  it('keeps the existing entry when a later score is lower or equal', () => {
    addScore({ name: 'Daniel', score: 150, rounds: 7, bestStreak: 5, reason: null })
    addScore({ name: 'Daniel', score: 90, rounds: 3, bestStreak: 1, reason: null })
    addScore({ name: 'Daniel', score: 150, rounds: 9, bestStreak: 6, reason: null })

    const board = loadLeaderboard()
    expect(board).toHaveLength(1)
    expect(board[0]).toMatchObject({ name: 'Daniel', score: 150, rounds: 7 })
  })

  it('matches nicknames case-insensitively and trims whitespace', () => {
    addScore({ name: 'Daniel', score: 100, rounds: 4, bestStreak: 2, reason: null })
    addScore({ name: '  daniel ', score: 130, rounds: 6, bestStreak: 3, reason: null })

    const board = loadLeaderboard()
    expect(board).toHaveLength(1)
    expect(board[0].score).toBe(130)
  })

  it('returns the existing entry (not a new one) when the score does not improve', () => {
    const first = addScore({ name: 'Daniel', score: 150, rounds: 7, bestStreak: 5, reason: null })
    const second = addScore({ name: 'Daniel', score: 80, rounds: 2, bestStreak: 1, reason: null })
    expect(second.entry.id).toBe(first.entry.id)
  })

  it('qualifies for an existing player only when beating their own best', () => {
    addScore({ name: 'Daniel', score: 100, rounds: 4, bestStreak: 2, reason: null })
    const board = loadLeaderboard()
    expect(qualifies(101, 'Daniel', board)).toBe(true)
    expect(qualifies(100, 'Daniel', board)).toBe(false)
    expect(qualifies(50, 'daniel', board)).toBe(false)
  })
})

describe('leaderboard storage - degrades gracefully when storage misbehaves', () => {
  const sample = { name: 'X', score: 10, rounds: 1, bestStreak: 1, reason: null } as const

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns [] (no throw) when reading window.localStorage throws', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('storage access denied')
      },
    })
    try {
      expect(loadLeaderboard()).toEqual([])
      // Writes degrade to a no-op rather than throwing.
      expect(() => addScore(sample)).not.toThrow()
    } finally {
      if (original) Object.defineProperty(window, 'localStorage', original)
    }
  })

  it('swallows setItem errors so a save never throws', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(() => addScore(sample)).not.toThrow()
  })

  it('swallows removeItem errors so a clear never throws', () => {
    vi.spyOn(window.localStorage, 'removeItem').mockImplementation(() => {
      throw new Error('remove failed')
    })
    expect(() => clearLeaderboard()).not.toThrow()
  })

  it('still generates an id when crypto.randomUUID is unavailable', () => {
    vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
      throw new Error('randomUUID unsupported')
    })
    const { entry } = addScore(sample)
    expect(entry.id).toBeTypeOf('string')
    expect(entry.id.length).toBeGreaterThan(0)
  })
})
