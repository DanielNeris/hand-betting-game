import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from '@/store/gameStore'
import { addScore, clearLeaderboard, loadLeaderboard } from '@/lib/storage/leaderboard'
import { baseState } from '@/tests/factories'

const reset = () => {
  clearLeaderboard()
  useGameStore.setState({
    view: 'landing',
    game: null,
    playerName: '',
    leaderboard: [],
    lastSubmittedId: null,
    scoreSubmitted: false,
  })
}

beforeEach(reset)

describe('gameStore flows', () => {
  it('starts a new game and switches to the game view', () => {
    useGameStore.getState().newGame('Daniel', 42)
    const { view, game } = useGameStore.getState()
    expect(view).toBe('game')
    expect(game?.status).toBe('playing')
    expect(game?.current.hand).toHaveLength(3)
  })

  it('stores the (trimmed) player name in the game state', () => {
    useGameStore.getState().newGame('  Daniel  ', 42)
    expect(useGameStore.getState().playerName).toBe('Daniel')
  })

  it('does not save anything to the leaderboard when a game starts', () => {
    useGameStore.getState().newGame('Daniel', 42)
    expect(useGameStore.getState().leaderboard).toHaveLength(0)
    expect(loadLeaderboard()).toHaveLength(0)
  })

  it('plays a round: resolves a bet, updates history and round count', () => {
    useGameStore.getState().newGame('Daniel', 42)
    useGameStore.getState().bet('higher')
    const { game } = useGameStore.getState()
    expect(game?.rounds).toBe(1)
    expect(game?.history).toHaveLength(1)
    expect(['win', 'loss']).toContain(game?.current.outcome)
  })

  it('ignores a bet when there is no active game', () => {
    expect(useGameStore.getState().game).toBeNull()
    useGameStore.getState().bet('higher')
    expect(useGameStore.getState().game).toBeNull()
  })

  it('refreshLeaderboard reloads persisted entries into the store', () => {
    addScore({ name: 'Persisted', score: 50, rounds: 3, bestStreak: 2, reason: 'tile-floor' })
    expect(useGameStore.getState().leaderboard).toHaveLength(0)
    useGameStore.getState().refreshLeaderboard()
    expect(useGameStore.getState().leaderboard[0]).toMatchObject({ name: 'Persisted', score: 50 })
  })

  it('returns to the landing screen on exit', () => {
    useGameStore.getState().newGame('Daniel', 42)
    useGameStore.getState().exitToLanding()
    expect(useGameStore.getState().view).toBe('landing')
  })

  it('only saves the score after game over (no-op while still playing)', () => {
    useGameStore.getState().newGame('Daniel', 42)
    useGameStore.getState().submitScore()
    expect(loadLeaderboard()).toHaveLength(0)
    expect(useGameStore.getState().scoreSubmitted).toBe(false)
  })

  it('saves a qualifying final score using the stored playerName', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 120, rounds: 8, bestStreak: 4, gameOverReason: 'tile-ceiling' }),
      playerName: 'Daniel',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()

    const stored = loadLeaderboard()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ name: 'Daniel', score: 120, rounds: 8 })
    expect(useGameStore.getState().leaderboard[0].score).toBe(120)
    expect(useGameStore.getState().lastSubmittedId).toBe(stored[0].id)
  })

  it('prevents a duplicate save for the same game over result', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 120, rounds: 8, bestStreak: 4, gameOverReason: 'tile-ceiling' }),
      playerName: 'Daniel',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()
    useGameStore.getState().submitScore()

    expect(loadLeaderboard()).toHaveLength(1)
    expect(useGameStore.getState().leaderboard).toHaveLength(1)
  })

  it('keeps a single leaderboard entry per player, updating to the best score', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 100, rounds: 4, bestStreak: 2, gameOverReason: 'tile-floor' }),
      playerName: 'Daniel',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()

    // A second, higher game over for the same player replaces the entry.
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 150, rounds: 8, bestStreak: 5, gameOverReason: 'tile-ceiling' }),
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()

    const board = loadLeaderboard()
    expect(board).toHaveLength(1)
    expect(board[0]).toMatchObject({ name: 'Daniel', score: 150 })
    expect(useGameStore.getState().leaderboard).toHaveLength(1)
  })

  it('falls back to a name override when no playerName is stored', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 90, rounds: 6, bestStreak: 3, gameOverReason: 'tile-floor' }),
      playerName: '',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore('Late Name')
    expect(loadLeaderboard()[0]).toMatchObject({ name: 'Late Name', score: 90 })
  })

  it('falls back to "Anonymous" when no name is available at all', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 75, rounds: 5, bestStreak: 2, gameOverReason: 'tile-floor' }),
      playerName: '   ',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()
    expect(loadLeaderboard()[0]).toMatchObject({ name: 'Anonymous', score: 75 })
  })

  it('does not record a non-qualifying (zero) score', () => {
    useGameStore.setState({
      game: baseState({ status: 'gameover', score: 0, gameOverReason: 'tile-floor' }),
      playerName: 'Nobody',
      scoreSubmitted: false,
    })
    useGameStore.getState().submitScore()
    expect(loadLeaderboard()).toHaveLength(0)
    expect(useGameStore.getState().scoreSubmitted).toBe(true)
  })
})
