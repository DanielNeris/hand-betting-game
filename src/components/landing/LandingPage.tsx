import { useState } from 'react'
import { motion } from 'framer-motion'
import { HAND_SIZE, NON_NUMBER_BASE_VALUE } from '@/lib/game'
import { useGameStore } from '@/store/gameStore'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { Leaderboard } from './Leaderboard'

const RULES = [
  `Each hand deals ${HAND_SIZE} Mahjong tiles. Bet whether the next hand's total will be Higher or Lower.`,
  `Number tiles score their face value. Winds & Dragons start at ${NON_NUMBER_BASE_VALUE} and drift ±1 each round they appear.`,
  'Win streaks raise your multiplier. A tie counts as a loss.',
  'The game ends if any tile value hits 0 or 10, or the draw pile runs out a third time.',
]

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
}

export function LandingPage() {
  const newGame = useGameStore((s) => s.newGame)
  const leaderboard = useGameStore((s) => s.leaderboard)
  const lastSubmittedId = useGameStore((s) => s.lastSubmittedId)
  // Prefill with the last player's name so a returning player can just hit New Game.
  const [name, setName] = useState(() => useGameStore.getState().playerName)

  const trimmed = name.trim()
  const start = () => {
    if (!trimmed) return
    newGame(trimmed)
  }

  return (
    <div className="mx-auto grid min-h-dvh max-w-5xl items-center gap-10 px-5 py-12 lg:grid-cols-2">
      <motion.div
        initial="initial"
        animate="animate"
        transition={{ staggerChildren: 0.1 }}
        className="flex flex-col items-start"
      >
        <motion.p
          variants={fadeUp}
          className="text-xs uppercase tracking-[0.4em] text-gold-300/80"
        >
          The Mahjong Parlor
        </motion.p>
        <motion.h1
          variants={fadeUp}
          className="mt-3 font-display text-6xl leading-none text-ivory text-shadow-deep sm:text-7xl"
        >
          Jade <span className="text-gold-300">&amp;</span> Gold
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-4 max-w-md text-lg text-ivory-300">
          A hand-betting game of nerve and probability, played with a full set of Mahjong tiles.
          Read the table, ride your streak, and don't let a tile run to the edge.
        </motion.p>

        <motion.form
          variants={fadeUp}
          onSubmit={(e) => {
            e.preventDefault()
            start()
          }}
          className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-stretch"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            autoComplete="off"
            placeholder="Enter your name"
            aria-label="Player name"
            className="min-w-0 flex-1 rounded-xl bg-felt-950/70 px-4 py-3 text-ivory ring-1 ring-gold-500/25 placeholder:text-ivory-300/50 focus:outline-none focus:ring-2 focus:ring-gold-400/60"
          />
          <Button
            type="submit"
            variant="primary"
            className="px-8 py-4 text-lg"
            disabled={!trimmed}
          >
            New Game
          </Button>
        </motion.form>

        <motion.div variants={fadeUp} className="mt-10 w-full max-w-md">
          <Panel title="How to play">
            <ul className="flex flex-col gap-2.5">
              {RULES.map((rule) => (
                <li key={rule} className="flex gap-2.5 text-sm text-ivory-300">
                  <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-gold-400" aria-hidden />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </motion.div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Leaderboard entries={leaderboard} highlightId={lastSubmittedId} />
      </motion.div>
    </div>
  )
}
