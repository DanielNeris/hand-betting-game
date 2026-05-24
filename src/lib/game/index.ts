/** Public API of the game engine. UI and store import from here. */
export * from './types'
export * from './constants'
export {
  buildDeck,
  tileValue,
  handValues,
  handTotal,
  isNumberTile,
  isNonNumberTile,
  createInitialTileValues,
  nonNumberTypeKeys,
  numberTypeKey,
  windTypeKey,
  dragonTypeKey,
  __resetTileIds,
} from './tiles'
export { shuffle, nextRandom, drawHand } from './deck'
export type { DrawParams, DrawResult } from './deck'
export { applyScore, multiplierForStreak } from './scoring'
export type { ScoreState, ScoreUpdate } from './scoring'
export { createGame, placeBet, resolveOutcome } from './engine'
