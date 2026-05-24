/**
 * Tile identity, deck construction, and value resolution. Pure functions only.
 */
import type { Dragon, NumberTile, Suit, Tile, TileValues, Wind } from './types'
import {
  DECK_COPIES,
  DRAGONS,
  NON_NUMBER_BASE_VALUE,
  NUMBER_RANKS,
  SUITS,
  WINDS,
} from './constants'

/* ---- Stable type keys (used to track dynamic values) ---- */

export const numberTypeKey = (suit: Suit, rank: number): string => `number:${suit}:${rank}`
export const windTypeKey = (face: Wind): string => `wind:${face}`
export const dragonTypeKey = (face: Dragon): string => `dragon:${face}`

/** Type guard: is this a number (suit) tile? */
export const isNumberTile = (tile: Tile): tile is NumberTile => tile.kind === 'number'

/** Non-number tiles (Winds/Dragons) are the ones with dynamic, evolving values. */
export const isNonNumberTile = (tile: Tile): boolean => tile.kind !== 'number'

/**
 * Instance ids are cosmetic (React keys / animation identity) and never affect
 * game logic, so a simple monotonic counter is sufficient.
 */
let idCounter = 0
const nextId = (): string => `t${(idCounter++).toString(36)}`

/** Reset the id counter - used by tests for stable snapshots. */
export const __resetTileIds = (): void => {
  idCounter = 0
}

/** Every non-number tile type key, used to seed the dynamic value map. */
export const nonNumberTypeKeys = (): string[] => [
  ...WINDS.map(windTypeKey),
  ...DRAGONS.map(dragonTypeKey),
]

/** Initial dynamic values: every Wind/Dragon type starts at the base value. */
export const createInitialTileValues = (): TileValues => {
  const values: TileValues = {}
  for (const key of nonNumberTypeKeys()) values[key] = NON_NUMBER_BASE_VALUE
  return values
}

/**
 * Build one full deck: `DECK_COPIES` of every number tile (3 suits × 1–9),
 * Wind, and Dragon. Standard Mahjong core set = 136 tiles.
 */
export const buildDeck = (): Tile[] => {
  const tiles: Tile[] = []
  for (let copy = 0; copy < DECK_COPIES; copy++) {
    for (const suit of SUITS) {
      for (const rank of NUMBER_RANKS) {
        tiles.push({ id: nextId(), kind: 'number', suit, rank, typeKey: numberTypeKey(suit, rank) })
      }
    }
    for (const face of WINDS) {
      tiles.push({ id: nextId(), kind: 'wind', face, typeKey: windTypeKey(face) })
    }
    for (const face of DRAGONS) {
      tiles.push({ id: nextId(), kind: 'dragon', face, typeKey: dragonTypeKey(face) })
    }
  }
  return tiles
}

/** Resolve a single tile's value: number tiles use face rank, others use the dynamic map. */
export const tileValue = (tile: Tile, values: TileValues): number =>
  isNumberTile(tile) ? tile.rank : values[tile.typeKey]

/** Per-tile values for a hand (parallel to the hand array). */
export const handValues = (hand: Tile[], values: TileValues): number[] =>
  hand.map((tile) => tileValue(tile, values))

/** Total value of a hand. */
export const handTotal = (hand: Tile[], values: TileValues): number =>
  hand.reduce((sum, tile) => sum + tileValue(tile, values), 0)
