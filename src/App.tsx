import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { useGameStore } from '@/store/gameStore'
import { LandingPage } from '@/components/landing/LandingPage'
import { GameBoard } from '@/components/game/GameBoard'

const screen = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.35, ease: 'easeOut' as const },
}

export function App() {
  const view = useGameStore((s) => s.view)

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh">
        <AnimatePresence>
          {view === 'landing' ? (
            <motion.div key="landing" {...screen}>
              <LandingPage />
            </motion.div>
          ) : (
            <motion.div key="game" {...screen}>
              <GameBoard />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  )
}
