import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { useGameStore } from '@/store/gameStore'
import { clearLeaderboard, loadLeaderboard } from '@/lib/storage/leaderboard'
import { baseState } from '@/tests/factories'

beforeEach(() => {
  clearLeaderboard()
  useGameStore.setState({
    view: 'landing',
    game: null,
    playerName: '',
    leaderboard: [],
    lastSubmittedId: null,
    scoreSubmitted: false,
  })
})

describe('integration: full game flow', () => {
  it('disables New Game until a player name is entered', async () => {
    const user = userEvent.setup()
    render(<App />)

    const button = screen.getByRole('button', { name: /new game/i })
    expect(button).toBeDisabled()

    await user.type(screen.getByLabelText(/player name/i), '   ')
    expect(button).toBeDisabled()

    await user.clear(screen.getByLabelText(/player name/i))
    await user.type(screen.getByLabelText(/player name/i), 'Daniel')
    expect(button).toBeEnabled()
  })

  it('starts the game with the entered name and shows it in the gameplay UI', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/player name/i), '  Daniel  ')
    await user.click(screen.getByRole('button', { name: /new game/i }))

    expect(await screen.findByText('Hand Total')).toBeInTheDocument()
    expect(useGameStore.getState().view).toBe('game')
    expect(useGameStore.getState().playerName).toBe('Daniel')
    expect(screen.getByText(/playing as/i)).toHaveTextContent('Playing as Daniel')

    await user.click(screen.getByRole('button', { name: /bet higher/i }))
    expect(useGameStore.getState().game?.rounds).toBe(1)
  })

  it('returns to the landing screen via Exit (navigation)', async () => {
    const user = userEvent.setup()
    useGameStore.getState().newGame('Daniel', 1)
    render(<App />)

    expect(useGameStore.getState().view).toBe('game')
    await user.click(screen.getByRole('button', { name: /exit/i }))

    expect(await screen.findByRole('button', { name: /new game/i })).toBeInTheDocument()
    expect(useGameStore.getState().view).toBe('landing')
  })

  it('saves a qualifying score with the stored name (no name re-entry)', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/player name/i), 'Daniel')
    await user.click(screen.getByRole('button', { name: /new game/i }))

    // Drive the game to a terminal state with a qualifying score.
    act(() => {
      useGameStore.setState({
        game: baseState({
          status: 'gameover',
          score: 140,
          rounds: 9,
          bestStreak: 5,
          emptyCount: 1,
          gameOverReason: 'tile-ceiling',
        }),
      })
    })

    const dialog = await screen.findByRole('dialog', { name: /game over/i })
    expect(screen.getByText(/final score/i)).toBeInTheDocument()
    // The name is shown, not asked for again.
    expect(dialog).toHaveTextContent('Playing as Daniel')
    expect(screen.queryByLabelText(/enter your name/i)).not.toBeInTheDocument()

    // A qualifying score is saved automatically - no Save button to click.
    expect(await screen.findByText(/score saved/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /save score/i })).not.toBeInTheDocument()

    const stored = loadLeaderboard()
    expect(stored[0]).toMatchObject({ name: 'Daniel', score: 140 })

    await user.click(screen.getByRole('button', { name: /back to landing/i }))
    expect(await screen.findByText('Daniel')).toBeInTheDocument()
  })

  it('shows a not-qualified message when the score misses the top 5', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText(/player name/i), 'Daniel')
    await user.click(screen.getByRole('button', { name: /new game/i }))

    act(() => {
      useGameStore.setState({
        game: baseState({ status: 'gameover', score: 0, rounds: 1, gameOverReason: 'tile-floor' }),
      })
    })

    expect(await screen.findByRole('dialog', { name: /game over/i })).toBeInTheDocument()
    expect(screen.getByText(/you did not reach the top 5 this time/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /save score/i })).not.toBeInTheDocument()
  })
})
