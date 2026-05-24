import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { RESHUFFLE_LIMIT } from '@/lib/game'
import { selectQualifies, useGameStore } from '@/store/gameStore'
import { Button } from '@/components/ui/Button'
import { HandView } from './HandView'
import { BettingControls } from './BettingControls'
import { GameStats } from './GameStats'
import { HistoryPanel } from './HistoryPanel'
import { GameOverScreen } from './GameOverScreen'

function StatChip({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-felt-950/40 px-3 py-1.5 ring-1 ring-gold-500/10">
      <span className="text-[0.6rem] uppercase tracking-widest text-ivory-300">{label} </span>
      <span className="font-display text-sm text-ivory tabular">{value}</span>
    </div>
  )
}

export function GameBoard() {
  const game = useGameStore((s) => s.game)
  const playerName = useGameStore((s) => s.playerName)
  const scoreSubmitted = useGameStore((s) => s.scoreSubmitted)
  const lastSubmittedId = useGameStore((s) => s.lastSubmittedId)
  const qualifies = useGameStore(selectQualifies)
  const bet = useGameStore((s) => s.bet)
  const newGame = useGameStore((s) => s.newGame)
  const exitToLanding = useGameStore((s) => s.exitToLanding)
  const submitScore = useGameStore((s) => s.submitScore)

  const isOver = game?.status === 'gameover'

  // Since the name is captured before the game starts, a qualifying score is
  // saved automatically on game over - no extra click needed. submitScore is
  // idempotent (guarded by scoreSubmitted), so this never double-saves. The
  // name-entry fallback only appears when no name is stored.
  useEffect(() => {
    if (isOver && qualifies && playerName.trim() !== '' && !scoreSubmitted) {
      submitScore()
    }
  }, [isOver, qualifies, playerName, scoreSubmitted, submitScore])

  // A game can't be started without a name, so this is just a safety net.
  if (!game) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Button variant="primary" onClick={exitToLanding}>
          Back to Landing
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={exitToLanding} aria-label="Exit to landing page">
            ← Exit
          </Button>
          {playerName && (
            <p className="text-sm text-ivory-300">
              Playing as <span className="font-display text-ivory">{playerName}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatChip label="Round" value={game.rounds} />
          <StatChip label="Draw" value={game.drawPile.length} />
          <StatChip label="Discard" value={game.discardPile.length} />
          <StatChip label="Reshuffles" value={`${game.emptyCount}/${RESHUFFLE_LIMIT}`} />
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col items-center gap-8 rounded-[var(--radius-card)] bg-felt-900/40 p-6 ring-1 ring-gold-500/10 lg:col-span-3">
          <HandView current={game.current} changedTypeKeys={game.changedTypeKeys} />
          <BettingControls prevTotal={game.current.total} disabled={isOver} onBet={bet} />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <GameStats
            score={game.score}
            streak={game.streak}
            multiplier={game.multiplier}
            bestStreak={game.bestStreak}
            tileValues={game.tileValues}
            changedTypeKeys={game.changedTypeKeys}
          />
          <HistoryPanel history={game.history} />
        </div>
      </div>

      <AnimatePresence>
        {isOver && (
          <GameOverScreen
            reason={game.gameOverReason}
            playerName={playerName}
            score={game.score}
            rounds={game.rounds}
            bestStreak={game.bestStreak}
            reshufflesUsed={game.emptyCount}
            qualifies={qualifies}
            saved={lastSubmittedId !== null}
            onSubmit={submitScore}
            onPlayAgain={() => newGame(playerName)}
            onExit={exitToLanding}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
