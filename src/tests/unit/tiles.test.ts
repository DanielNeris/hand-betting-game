import { describe, expect, it } from 'vitest'
import {
  buildDeck,
  createInitialTileValues,
  DECK_COPIES,
  handTotal,
  handValues,
  isNumberTile,
  NON_NUMBER_BASE_VALUE,
  nonNumberTypeKeys,
  numberTypeKey,
  tileValue,
} from '@/lib/game'
import { dragonTile, numTile } from '@/tests/factories'

describe('tile definitions', () => {
  it('builds a 136-tile deck (4 copies of every tile)', () => {
    const deck = buildDeck()
    expect(deck).toHaveLength(136)
    // 3 suits × 9 ranks + 4 winds + 3 dragons = 34 distinct tiles × 4 copies.
    expect(34 * DECK_COPIES).toBe(136)
  })

  it('has the correct distribution per kind', () => {
    const deck = buildDeck()
    const count = (kind: string) => deck.filter((t) => t.kind === kind).length
    expect(count('number')).toBe(108) // 3 × 9 × 4
    expect(count('wind')).toBe(16) // 4 × 4
    expect(count('dragon')).toBe(12) // 3 × 4
  })

  it('uses stable type keys', () => {
    expect(numberTypeKey('bamboo', 5)).toBe('number:bamboo:5')
    const deck = buildDeck()
    const reds = deck.filter((t) => t.typeKey === 'dragon:red')
    expect(reds).toHaveLength(DECK_COPIES)
  })

  it('number tiles use their face value', () => {
    const values = createInitialTileValues()
    expect(tileValue(numTile('circles', 7), values)).toBe(7)
    expect(isNumberTile(numTile('circles', 7))).toBe(true)
  })

  it('non-number tiles start at the base value of 5', () => {
    const values = createInitialTileValues()
    for (const key of nonNumberTypeKeys()) expect(values[key]).toBe(NON_NUMBER_BASE_VALUE)
    expect(tileValue(dragonTile('green'), values)).toBe(5)
    expect(isNumberTile(dragonTile('green'))).toBe(false)
  })

  it('resolves dynamic non-number values from the value map', () => {
    const values = { ...createInitialTileValues(), 'dragon:red': 8 }
    expect(tileValue(dragonTile('red'), values)).toBe(8)
  })

  it('totals a hand from per-tile values', () => {
    const values = createInitialTileValues() // dragon:red = 5
    const hand = [numTile('bamboo', 3), numTile('circles', 4), dragonTile('red')]
    expect(handValues(hand, values)).toEqual([3, 4, 5])
    expect(handTotal(hand, values)).toBe(12)
  })
})
