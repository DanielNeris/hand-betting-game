/**
 * Scoring model (pure).
 *
 * Each correct bet awards `handTotal × multiplier`, where the multiplier grows
 * with the win streak. A loss (including a tie) resets the streak and awards
 * nothing. This keeps the leaderboard meaningful and rewards risk-taking.
 */
import type { RoundOutcome } from './types'
import { MAX_MULTIPLIER } from './constants'

export interface ScoreState {
  score: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
}

/** Multiplier applied to the next win, given the current win streak. */
export const multiplierForStreak = (streak: number): number =>
  Math.min(streak + 1, MAX_MULTIPLIER)

export interface ScoreUpdate {
  next: ScoreState;
  /** Points gained this round (0 on a loss). */
  delta: number;
}

/**
 * Apply a round outcome to the score state.
 * - win  → score += handTotal × multiplier(streak); streak++.
 * - loss → streak resets to 0; no points.
 */
export const applyScore = (
  prev: ScoreState,
  outcome: RoundOutcome,
  handTotal: number,
): ScoreUpdate => {
  if (outcome === 'win') {
    const delta = handTotal * multiplierForStreak(prev.streak)
    const streak = prev.streak + 1
    return {
      next: {
        score: prev.score + delta,
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
        multiplier: multiplierForStreak(streak),
      },
      delta,
    }
  }

  return {
    next: {
      score: prev.score,
      streak: 0,
      bestStreak: prev.bestStreak,
      multiplier: multiplierForStreak(0),
    },
    delta: 0,
  }
}
