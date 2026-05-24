/**
 * The Hand Betting Game engine - the public, pure, deterministic API.
 *
 * `createGame` produces an initial state; `placeBet` advances it. The engine
 * never mutates its input and never reads the clock or `Math.random` (the PRNG
 * seed is threaded through state), so the same inputs always produce the same
 * output. All UI/state code goes through this module.
 */
import type {
  BetDirection,
  GameOverReason,
  GameState,
  RoundOutcome,
  RoundRecord,
  Tile,
  TileValues,
} from './types'
import {
  HAND_SIZE,
  RESHUFFLE_LIMIT,
  TILE_VALUE_CEILING,
  TILE_VALUE_FLOOR,
} from './constants'
import { buildDeck, createInitialTileValues, handValues, isNonNumberTile } from './tiles'
import { drawHand, shuffle } from './deck'
import { applyScore, multiplierForStreak } from './scoring'

const sum = (nums: number[]): number => nums.reduce((a, b) => a + b, 0)

/** Create a fresh game: shuffle a deck, deal the opening hand, reset all counters. */
export const createGame = (seed: number = Date.now()): GameState => {
  const tileValues = createInitialTileValues()
  const [deck, seedAfterShuffle] = shuffle(buildDeck(), seed)

  const hand = deck.slice(0, HAND_SIZE)
  const drawPile = deck.slice(HAND_SIZE)
  const values = handValues(hand, tileValues)

  const current: RoundRecord = {
    round: 0,
    hand,
    values,
    total: sum(values),
    bet: null,
    outcome: null,
    scoreDelta: 0,
  }

  return {
    status: 'playing',
    drawPile,
    discardPile: [],
    current,
    tileValues,
    score: 0,
    streak: 0,
    bestStreak: 0,
    multiplier: multiplierForStreak(0),
    rounds: 0,
    emptyCount: 0,
    history: [],
    changedTypeKeys: [],
    gameOverReason: null,
    seed: seedAfterShuffle,
  }
}

/** Resolve a bet against the two totals. A tie always counts as a loss. */
export const resolveOutcome = (
  prevTotal: number,
  nextTotal: number,
  bet: BetDirection,
): RoundOutcome => {
  if (nextTotal === prevTotal) return 'loss'
  const wentHigher = nextTotal > prevTotal
  const correct = bet === 'higher' ? wentHigher : !wentHigher
  return correct ? 'win' : 'loss'
}

/**
 * Apply dynamic scaling: each non-number tile *type* present in the hand moves
 * by +1 (win) or −1 (loss). Counted once per type so a value can only step by 1.
 */
const applyScaling = (
  hand: Tile[],
  values: TileValues,
  outcome: RoundOutcome,
): { tileValues: TileValues; changed: string[] } => {
  const delta = outcome === 'win' ? 1 : -1
  const changed = [...new Set(hand.filter(isNonNumberTile).map((t) => t.typeKey))]
  const tileValues = { ...values }
  for (const key of changed) tileValues[key] += delta
  return { tileValues, changed }
}

/** Game over if any tile-type value has reached the floor (0) or ceiling (10). */
const detectTileGameOver = (values: TileValues): GameOverReason | null => {
  for (const key of Object.keys(values)) {
    if (values[key] <= TILE_VALUE_FLOOR) return 'tile-floor'
    if (values[key] >= TILE_VALUE_CEILING) return 'tile-ceiling'
  }
  return null
}

/**
 * Place a Higher/Lower bet on the next hand. Order of operations:
 * discard current hand → draw next hand (reshuffle/exhaust) → compute total →
 * resolve outcome → scale tile values → score → record history → check game over.
 */
export const placeBet = (state: GameState, bet: BetDirection): GameState => {
  if (state.status !== 'playing') return state

  const draw = drawHand({
    drawPile: state.drawPile,
    discardPile: [...state.discardPile, ...state.current.hand],
    emptyCount: state.emptyCount,
    seed: state.seed,
    handSize: HAND_SIZE,
    reshuffleLimit: RESHUFFLE_LIMIT,
  })

  // 3rd time the draw pile ran out → game over, no new hand dealt.
  if (draw.exhausted) {
    return {
      ...state,
      emptyCount: draw.emptyCount,
      status: 'gameover',
      gameOverReason: 'draw-exhausted',
      changedTypeKeys: [],
    }
  }

  const values = handValues(draw.drawn, state.tileValues)
  const total = sum(values)
  const outcome = resolveOutcome(state.current.total, total, bet)
  const scaled = applyScaling(draw.drawn, state.tileValues, outcome)
  const { next: score, delta } = applyScore(
    {
      score: state.score,
      streak: state.streak,
      bestStreak: state.bestStreak,
      multiplier: state.multiplier,
    },
    outcome,
    total,
  )

  const round = state.rounds + 1
  const current: RoundRecord = {
    round,
    hand: draw.drawn,
    values,
    total,
    bet,
    outcome,
    scoreDelta: delta,
  }

  const tileReason = detectTileGameOver(scaled.tileValues)

  return {
    ...state,
    drawPile: draw.drawPile,
    discardPile: draw.discardPile,
    emptyCount: draw.emptyCount,
    seed: draw.seed,
    tileValues: scaled.tileValues,
    changedTypeKeys: scaled.changed,
    current,
    history: [...state.history, state.current],
    score: score.score,
    streak: score.streak,
    bestStreak: score.bestStreak,
    multiplier: score.multiplier,
    rounds: round,
    status: tileReason ? 'gameover' : 'playing',
    gameOverReason: tileReason,
  }
}
