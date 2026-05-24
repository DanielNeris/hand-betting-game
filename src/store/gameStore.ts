/**
 * The Zustand store - intentionally thin.
 *
 * It holds the current view, the engine's `GameState`, and the leaderboard.
 * Every game transition is delegated to the pure engine (`createGame`,
 * `placeBet`); the store contains no game rules of its own.
 */
import { create } from 'zustand'
import type { BetDirection, GameState } from '@/lib/game'
import { createGame, placeBet } from '@/lib/game'
import {
  addScore,
  loadLeaderboard,
  qualifies,
  type LeaderboardEntry,
} from '@/lib/storage/leaderboard'

export type View = 'landing' | 'game'

interface GameStore {
  view: View
  game: GameState | null
  /** Name of the player driving the current/last game; set before the game starts. */
  playerName: string
  leaderboard: LeaderboardEntry[]
  /** Id of the entry just submitted (so the leaderboard can highlight it). */
  lastSubmittedId: string | null
  /** Whether the current finished game's score has been recorded. */
  scoreSubmitted: boolean

  newGame: (name: string, seed?: number) => void
  bet: (direction: BetDirection) => void
  exitToLanding: () => void
  /** Record the finished game's score under the stored player name (or an override). */
  submitScore: (nameOverride?: string) => void
  refreshLeaderboard: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  view: 'landing',
  game: null,
  playerName: '',
  leaderboard: loadLeaderboard(),
  lastSubmittedId: null,
  scoreSubmitted: false,

  // Starting a game never touches the leaderboard - scores are only recorded
  // after game over, in submitScore.
  newGame: (name, seed) =>
    set({
      game: createGame(seed),
      playerName: name.trim(),
      view: 'game',
      lastSubmittedId: null,
      scoreSubmitted: false,
    }),

  bet: (direction) => {
    const { game } = get()
    if (!game) return
    set({ game: placeBet(game, direction) })
  },

  exitToLanding: () => set({ view: 'landing' }),

  submitScore: (nameOverride) => {
    const { game, scoreSubmitted, playerName, leaderboard } = get()
    // The scoreSubmitted guard makes this idempotent - duplicate saves for the
    // same game-over result are no-ops.
    if (!game || game.status !== 'gameover' || scoreSubmitted) return
    const name = (nameOverride ?? playerName).trim() || 'Anonymous'
    if (!qualifies(game.score, name, leaderboard)) {
      set({ scoreSubmitted: true })
      return
    }
    const { entries, entry } = addScore({
      name,
      score: game.score,
      rounds: game.rounds,
      bestStreak: game.bestStreak,
      reason: game.gameOverReason,
    })
    set({
      leaderboard: entries,
      lastSubmittedId: entry.id,
      scoreSubmitted: true,
    })
  },

  refreshLeaderboard: () => set({ leaderboard: loadLeaderboard() }),
}))

/** Convenience: does the finished game's score qualify for the leaderboard? */
export const selectQualifies = (state: GameStore): boolean =>
  !!state.game &&
  state.game.status === 'gameover' &&
  qualifies(state.game.score, state.playerName, state.leaderboard)
