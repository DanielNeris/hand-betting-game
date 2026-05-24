/**
 * Tunable game rules. Every magic number lives here so the game can be
 * re-balanced or extended (onsite) by editing a single file.
 */
import type { Dragon, Suit, Wind } from './types'

/** Tiles drawn per hand. The brief says "tiles" (plural) with a total. */
export const HAND_SIZE = 3

/** Base value for non-number tiles (Winds/Dragons). */
export const NON_NUMBER_BASE_VALUE = 5

/** A tile-type value reaching this floor ends the game. */
export const TILE_VALUE_FLOOR = 0

/** A tile-type value reaching this ceiling ends the game. */
export const TILE_VALUE_CEILING = 10

/** Copies of every tile in one deck (standard Mahjong = 4). */
export const DECK_COPIES = 4

/** The game ends when the draw pile runs out this many times. */
export const RESHUFFLE_LIMIT = 3

/** Upper bound on the streak multiplier. */
export const MAX_MULTIPLIER = 5

/** Number of high scores kept on the leaderboard. */
export const LEADERBOARD_SIZE = 5

export const SUITS: readonly Suit[] = ['bamboo', 'circles', 'characters']
export const NUMBER_RANKS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9]
export const WINDS: readonly Wind[] = ['east', 'south', 'west', 'north']
export const DRAGONS: readonly Dragon[] = ['red', 'green', 'white']
