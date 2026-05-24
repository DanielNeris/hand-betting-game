/**
 * Deck operations: a seeded PRNG, deterministic shuffle, and the draw/reshuffle
 * routine. Everything is pure - randomness is threaded via an explicit seed so
 * the engine stays deterministic and testable.
 */
import type { Tile } from './types'
import { buildDeck } from './tiles'

/**
 * mulberry32 PRNG in functional form. Returns `[value in [0,1), nextSeed]`.
 * Same seed always yields the same value + next seed.
 */
export const nextRandom = (seed: number): [number, number] => {
  const a = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296
  return [value, a]
}

/**
 * Fisher–Yates shuffle using the seeded PRNG. Pure: returns a new array and the
 * advanced seed without mutating the input.
 */
export const shuffle = <T>(items: readonly T[], seed: number): [T[], number] => {
  const arr = items.slice()
  let s = seed
  for (let i = arr.length - 1; i > 0; i--) {
    const [r, next] = nextRandom(s)
    s = next
    const j = Math.floor(r * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return [arr, s]
}

export interface DrawParams {
  drawPile: Tile[];
  discardPile: Tile[];
  emptyCount: number;
  seed: number;
  handSize: number;
  reshuffleLimit: number;
}

export interface DrawResult {
  drawn: Tile[];
  drawPile: Tile[];
  discardPile: Tile[];
  emptyCount: number;
  seed: number;
  /** True when the draw pile ran out for the `reshuffleLimit`-th time → game over. */
  exhausted: boolean;
}

/**
 * Draw `handSize` tiles. If the draw pile cannot fund a full hand, that counts
 * as the pile "running out": on the `reshuffleLimit`-th time the game is over;
 * otherwise a fresh deck is added to the discard pile, shuffled, and becomes the
 * new draw pile (no tiles are ever lost).
 */
export const drawHand = (params: DrawParams): DrawResult => {
  let { drawPile, discardPile, emptyCount, seed } = params
  const { handSize, reshuffleLimit } = params

  if (drawPile.length < handSize) {
    emptyCount += 1
    if (emptyCount >= reshuffleLimit) {
      return { drawn: [], drawPile, discardPile, emptyCount, seed, exhausted: true }
    }
    // Reshuffle: leftover draw pile + discard pile + a fresh deck.
    const combined = [...drawPile, ...discardPile, ...buildDeck()]
    const [shuffled, nextSeed] = shuffle(combined, seed)
    drawPile = shuffled
    discardPile = []
    seed = nextSeed
  }

  const drawn = drawPile.slice(0, handSize)
  const remaining = drawPile.slice(handSize)
  return { drawn, drawPile: remaining, discardPile, emptyCount, seed, exhausted: false }
}
