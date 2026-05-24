import { describe, expect, it } from 'vitest'
import {
  __resetTileIds,
  createGame,
  createInitialTileValues,
  HAND_SIZE,
  NON_NUMBER_BASE_VALUE,
  nonNumberTypeKeys,
  placeBet,
  resolveOutcome,
} from '@/lib/game'
import { baseState, dragonTile, numTile } from '@/tests/factories'

describe('createGame', () => {
  it('produces a valid initial playing state', () => {
    const game = createGame(123)
    expect(game.status).toBe('playing')
    expect(game.current.hand).toHaveLength(HAND_SIZE)
    expect(game.drawPile).toHaveLength(136 - HAND_SIZE)
    expect(game.discardPile).toEqual([])
    expect(game.score).toBe(0)
    expect(game.history).toEqual([])
    for (const key of nonNumberTypeKeys()) {
      expect(game.tileValues[key]).toBe(NON_NUMBER_BASE_VALUE)
    }
  })

  it('is deterministic for a given seed', () => {
    __resetTileIds()
    const a = createGame(777)
    __resetTileIds()
    const b = createGame(777)
    expect(a).toEqual(b)
  })
})

describe('resolveOutcome (tie counts as a loss)', () => {
  it('bet higher', () => {
    expect(resolveOutcome(5, 9, 'higher')).toBe('win')
    expect(resolveOutcome(9, 5, 'higher')).toBe('loss')
  })
  it('bet lower', () => {
    expect(resolveOutcome(9, 5, 'lower')).toBe('win')
    expect(resolveOutcome(5, 9, 'lower')).toBe('loss')
  })
  it('equal totals are always a loss', () => {
    expect(resolveOutcome(7, 7, 'higher')).toBe('loss')
    expect(resolveOutcome(7, 7, 'lower')).toBe('loss')
  })
})

describe('placeBet - dynamic scaling', () => {
  it('increases non-number tile values on a winning hand', () => {
    const state = baseState({
      current: { round: 0, hand: [], values: [], total: 5, bet: null, outcome: null, scoreDelta: 0 },
      drawPile: [dragonTile('red'), numTile('bamboo', 9), numTile('bamboo', 9)], // 5 + 9 + 9 = 23 > 5
    })
    const next = placeBet(state, 'higher')
    expect(next.current.outcome).toBe('win')
    expect(next.tileValues['dragon:red']).toBe(NON_NUMBER_BASE_VALUE + 1)
    expect(next.score).toBe(23) // first win, ×1
    expect(next.streak).toBe(1)
    expect(next.rounds).toBe(1)
    expect(next.history).toHaveLength(1)
    expect(next.status).toBe('playing')
  })

  it('decreases non-number tile values on a losing hand', () => {
    const state = baseState({
      current: { round: 0, hand: [], values: [], total: 30, bet: null, outcome: null, scoreDelta: 0 },
      drawPile: [dragonTile('red'), numTile('bamboo', 9), numTile('bamboo', 9)], // 23 < 30
    })
    const next = placeBet(state, 'higher')
    expect(next.current.outcome).toBe('loss')
    expect(next.tileValues['dragon:red']).toBe(NON_NUMBER_BASE_VALUE - 1)
    expect(next.score).toBe(0)
    expect(next.streak).toBe(0)
  })

  it('a tie counts as a loss', () => {
    const state = baseState({
      current: { round: 0, hand: [], values: [], total: 23, bet: null, outcome: null, scoreDelta: 0 },
      drawPile: [dragonTile('red'), numTile('bamboo', 9), numTile('bamboo', 9)], // also 23
    })
    expect(placeBet(state, 'higher').current.outcome).toBe('loss')
    expect(placeBet(state, 'lower').current.outcome).toBe('loss')
  })
})

describe('placeBet - game over', () => {
  it('ends when a tile value reaches the ceiling (10)', () => {
    const state = baseState({
      tileValues: { ...createInitialTileValues(), 'dragon:red': 9 },
      current: { round: 0, hand: [], values: [], total: 5, bet: null, outcome: null, scoreDelta: 0 },
      drawPile: [dragonTile('red'), numTile('bamboo', 9), numTile('bamboo', 9)], // win → red 9→10
    })
    const next = placeBet(state, 'higher')
    expect(next.status).toBe('gameover')
    expect(next.gameOverReason).toBe('tile-ceiling')
    expect(next.tileValues['dragon:red']).toBe(10)
  })

  it('ends when a tile value reaches the floor (0)', () => {
    const state = baseState({
      tileValues: { ...createInitialTileValues(), 'dragon:red': 1 },
      current: { round: 0, hand: [], values: [], total: 30, bet: null, outcome: null, scoreDelta: 0 },
      drawPile: [dragonTile('red'), numTile('bamboo', 9), numTile('bamboo', 9)], // loss → red 1→0
    })
    const next = placeBet(state, 'higher')
    expect(next.status).toBe('gameover')
    expect(next.gameOverReason).toBe('tile-floor')
    expect(next.tileValues['dragon:red']).toBe(0)
  })

  it('ends when the draw pile runs out for the 3rd time', () => {
    const state = baseState({ drawPile: [], discardPile: [], emptyCount: 2 })
    const next = placeBet(state, 'higher')
    expect(next.status).toBe('gameover')
    expect(next.gameOverReason).toBe('draw-exhausted')
    expect(next.rounds).toBe(0) // no hand was dealt
  })

  it('is a no-op once the game is over', () => {
    const over = baseState({ status: 'gameover', gameOverReason: 'tile-floor' })
    expect(placeBet(over, 'higher')).toBe(over)
  })
})
