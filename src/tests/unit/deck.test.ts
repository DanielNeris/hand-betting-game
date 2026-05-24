import { describe, expect, it } from 'vitest'
import { buildDeck, drawHand, nextRandom, shuffle } from '@/lib/game'
import { numTile } from '@/tests/factories'

describe('seeded RNG', () => {
  it('is deterministic for a given seed', () => {
    expect(nextRandom(1)).toEqual(nextRandom(1))
    const [value] = nextRandom(12345)
    expect(value).toBeGreaterThanOrEqual(0)
    expect(value).toBeLessThan(1)
  })

  it('advances to a different seed', () => {
    const [, next] = nextRandom(7)
    expect(next).not.toBe(7)
  })
})

describe('shuffle', () => {
  it('is deterministic for a given seed', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const [a] = shuffle(input, 42)
    const [b] = shuffle(input, 42)
    expect(a).toEqual(b)
  })

  it('preserves the multiset and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const [shuffled] = shuffle(input, 99)
    expect([...shuffled].sort((x, y) => x - y)).toEqual(input)
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) // unchanged
  })

  it('different seeds generally produce different orders', () => {
    const input = buildDeck()
    const [a] = shuffle(input, 1)
    const [b] = shuffle(input, 2)
    expect(a.map((t) => t.id)).not.toEqual(b.map((t) => t.id))
  })
})

describe('drawHand', () => {
  const params = { handSize: 3, reshuffleLimit: 3 }

  it('draws the requested number of tiles from the top', () => {
    const drawPile = [numTile('bamboo', 1), numTile('bamboo', 2), numTile('bamboo', 3), numTile('bamboo', 4)]
    const result = drawHand({ drawPile, discardPile: [], emptyCount: 0, seed: 1, ...params })
    expect(result.exhausted).toBe(false)
    expect(result.drawn).toHaveLength(3)
    expect(result.drawPile).toHaveLength(1)
    expect(result.emptyCount).toBe(0)
  })

  it('reshuffles a fresh deck + discard when the draw pile is too small', () => {
    const drawPile = [numTile('bamboo', 1)] // only 1, need 3
    const discardPile = [numTile('circles', 9), numTile('circles', 8)]
    const result = drawHand({ drawPile, discardPile, emptyCount: 0, seed: 5, ...params })
    expect(result.exhausted).toBe(false)
    expect(result.emptyCount).toBe(1)
    expect(result.discardPile).toEqual([]) // discard folded into the new draw pile
    // leftover(1) + discard(2) + fresh deck(136) = 139, minus the 3 drawn = 136 remaining.
    expect(result.drawn).toHaveLength(3)
    expect(result.drawPile).toHaveLength(136)
  })

  it('ends the game when the draw pile runs out for the 3rd time', () => {
    const result = drawHand({ drawPile: [], discardPile: [], emptyCount: 2, seed: 1, ...params })
    expect(result.exhausted).toBe(true)
    expect(result.emptyCount).toBe(3)
  })
})
