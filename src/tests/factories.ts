/** Test helpers: tile builders and a controllable base game state. */
import type { Dragon, GameState, NumberTile, DragonTile, Suit, Wind, WindTile } from '@/lib/game'
import {
  createInitialTileValues,
  dragonTypeKey,
  multiplierForStreak,
  numberTypeKey,
  windTypeKey,
} from '@/lib/game'

let n = 0
export const numTile = (suit: Suit, rank: number): NumberTile => ({
  id: `n${n++}`,
  kind: 'number',
  suit,
  rank,
  typeKey: numberTypeKey(suit, rank),
})
export const dragonTile = (face: Dragon): DragonTile => ({
  id: `d${n++}`,
  kind: 'dragon',
  face,
  typeKey: dragonTypeKey(face),
})
export const windTile = (face: Wind): WindTile => ({
  id: `w${n++}`,
  kind: 'wind',
  face,
  typeKey: windTypeKey(face),
})

/** A fully-formed, playing game state that tests can override field-by-field. */
export const baseState = (overrides: Partial<GameState> = {}): GameState => ({
  status: 'playing',
  drawPile: [],
  discardPile: [],
  current: { round: 0, hand: [], values: [], total: 0, bet: null, outcome: null, scoreDelta: 0 },
  tileValues: createInitialTileValues(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  multiplier: multiplierForStreak(0),
  rounds: 0,
  emptyCount: 0,
  history: [],
  changedTypeKeys: [],
  gameOverReason: null,
  seed: 1,
  ...overrides,
})
