import { useState } from 'react'
import { motion } from 'framer-motion'
import type { GameOverReason } from '@/lib/game'
import { RESHUFFLE_LIMIT } from '@/lib/game'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Button } from '@/components/ui/Button'

interface GameOverScreenProps {
  reason: GameOverReason | null;
  playerName: string;
  score: number;
  rounds: number;
  bestStreak: number;
  reshufflesUsed: number;
  qualifies: boolean;
  saved: boolean;
  onSubmit: (nameOverride?: string) => void;
  onPlayAgain: () => void;
  onExit: () => void;
}

const REASON_COPY: Record<GameOverReason, { title: string; detail: string }> = {
  'tile-ceiling': {
    title: 'A Tile Maxed Out',
    detail: 'A tile value climbed all the way to 10. The parlor calls the game.',
  },
  'tile-floor': {
    title: 'A Tile Bottomed Out',
    detail: 'A tile value dropped all the way to 0. The game ends here.',
  },
  'draw-exhausted': {
    title: 'Out of Tiles',
    detail: `The draw pile ran dry for the ${RESHUFFLE_LIMIT}rd time.`,
  },
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-felt-950/50 px-3 py-2 text-center ring-1 ring-gold-500/15">
      <div className="font-display text-2xl text-ivory tabular">{value}</div>
      <div className="text-[0.6rem] uppercase tracking-widest text-ivory-300">{label}</div>
    </div>
  )
}

export function GameOverScreen({
  reason,
  playerName,
  score,
  rounds,
  bestStreak,
  reshufflesUsed,
  qualifies,
  saved,
  onSubmit,
  onPlayAgain,
  onExit,
}: GameOverScreenProps) {
  // We only ask for a name here if it's somehow missing - normally it was set
  // before the game started.
  const needsName = playerName.trim() === ''
  const [name, setName] = useState('')
  const copy = reason ? REASON_COPY[reason] : { title: 'Game Over', detail: '' }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 grid place-items-center bg-felt-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game over"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="w-full max-w-md rounded-[var(--radius-card)] bg-felt-850 p-7 text-center shadow-[var(--shadow-card)] ring-1 ring-gold-500/25"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-gold-300/80">Game Over</p>
        <h2 className="mt-1 font-display text-3xl text-ivory">{copy.title}</h2>
        <p className="mt-2 text-sm text-ivory-300">{copy.detail}</p>
        {!needsName && (
          <p className="mt-3 text-sm text-ivory-300">
            Playing as <span className="font-display text-ivory">{playerName}</span>
          </p>
        )}

        <div className="my-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gold-300/80">Final Score</p>
          <div className="font-display text-6xl text-gold-300 text-shadow-deep">
            <AnimatedNumber value={score} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Stat label="Rounds" value={rounds} />
          <Stat label="Best streak" value={bestStreak} />
          <Stat label="Reshuffles" value={reshufflesUsed} />
        </div>

        <div className="mt-6 min-h-[5.5rem]">
          {saved ? (
            <p className="rounded-xl bg-jade-600/15 px-4 py-3 text-sm text-jade-400 ring-1 ring-jade-500/30">
              ★ Score saved!
            </p>
          ) : !qualifies ? (
            <p className="rounded-xl bg-felt-950/50 px-4 py-3 text-sm text-ivory-300 ring-1 ring-gold-500/15">
              You did not reach the top 5 this time.
            </p>
          ) : needsName ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                onSubmit(name)
              }}
              className="flex flex-col gap-2"
            >
              <label htmlFor="player-name" className="text-left text-xs text-ivory-300">
                You made the top 5! Enter your name:
              </label>
              <div className="flex gap-2">
                <input
                  id="player-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={18}
                  autoComplete="off"
                  placeholder="Enter your name"
                  className="min-w-0 flex-1 rounded-xl bg-felt-950/70 px-3 py-2 text-ivory ring-1 ring-gold-500/25 placeholder:text-ivory-300/50 focus:ring-gold-400/60"
                />
                <Button type="submit" variant="primary" disabled={!name.trim()}>
                  Save Score
                </Button>
              </div>
            </form>
          ) : (
            <p className="rounded-xl bg-jade-600/15 px-4 py-3 text-sm text-jade-400 ring-1 ring-jade-500/30">
              You made the top 5! Saving your score...
            </p>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="primary" onClick={onPlayAgain}>
            Play Again
          </Button>
          <Button variant="secondary" onClick={onExit}>
            Back to Landing
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
