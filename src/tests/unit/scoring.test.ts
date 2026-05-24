import { describe, expect, it } from 'vitest'
import { applyScore, MAX_MULTIPLIER, multiplierForStreak, type ScoreState } from '@/lib/game'

const fresh: ScoreState = { score: 0, streak: 0, bestStreak: 0, multiplier: 1 }

describe('multiplierForStreak', () => {
  it('grows with the streak and caps at MAX_MULTIPLIER', () => {
    expect(multiplierForStreak(0)).toBe(1)
    expect(multiplierForStreak(1)).toBe(2)
    expect(multiplierForStreak(MAX_MULTIPLIER + 10)).toBe(MAX_MULTIPLIER)
  })
})

describe('applyScore', () => {
  it('awards handTotal × multiplier on a win and grows the streak', () => {
    const { next, delta } = applyScore(fresh, 'win', 12)
    expect(delta).toBe(12) // first win uses multiplier 1
    expect(next.score).toBe(12)
    expect(next.streak).toBe(1)
    expect(next.bestStreak).toBe(1)
  })

  it('escalates the multiplier on consecutive wins', () => {
    let s = fresh
    s = applyScore(s, 'win', 10).next // ×1 → +10  (score 10, streak 1)
    const second = applyScore(s, 'win', 10) // ×2 → +20
    expect(second.delta).toBe(20)
    expect(second.next.score).toBe(30)
    expect(second.next.streak).toBe(2)
  })

  it('resets the streak and awards nothing on a loss', () => {
    const won = applyScore(fresh, 'win', 50).next // streak 1, score 50
    const lost = applyScore(won, 'loss', 50)
    expect(lost.delta).toBe(0)
    expect(lost.next.score).toBe(50)
    expect(lost.next.streak).toBe(0)
    expect(lost.next.bestStreak).toBe(1) // best streak preserved
  })
})
