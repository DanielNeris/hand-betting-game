import { AnimatePresence, motion, type Variants } from 'framer-motion'
import type { RoundRecord, Tile } from '@/lib/game'
import { isNumberTile } from '@/lib/game'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { TileCard } from './TileCard'

interface HandViewProps {
  current: RoundRecord;
  changedTypeKeys: string[];
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
}

const item: Variants = {
  hidden: { opacity: 0, rotateY: 90, y: 18 },
  show: { opacity: 1, rotateY: 0, y: 0, transition: { type: 'spring', stiffness: 240, damping: 22 } },
}

export function HandView({ current, changedTypeKeys }: HandViewProps) {
  const isWin = current.outcome === 'win'
  const isLoss = current.outcome === 'loss'

  const deltaFor = (tile: Tile): number => {
    if (isNumberTile(tile) || !current.outcome || !changedTypeKeys.includes(tile.typeKey)) return 0
    return isWin ? 1 : -1
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative" style={{ perspective: 1100 }}>
        <AnimatePresence>
          {current.outcome && (
            <motion.div
              key={`glow-${current.round}`}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 0.5, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              aria-hidden
              className={`absolute -inset-8 -z-10 rounded-full blur-2xl ${isWin ? 'bg-win/40' : 'bg-loss/30'}`}
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.round}
            variants={container}
            initial="hidden"
            animate="show"
            exit="exit"
            className="flex items-end justify-center gap-3 sm:gap-4"
          >
            {current.hand.map((tile, i) => (
              <motion.div key={tile.id} variants={item} style={{ transformStyle: 'preserve-3d' }}>
                <TileCard tile={tile} value={current.values[i]} delta={deltaFor(tile)} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="text-center">
        <p className="text-[0.7rem] uppercase tracking-[0.32em] text-accent/80">Hand Total</p>
        <div className="font-display text-5xl text-fg text-shadow-deep sm:text-6xl">
          <AnimatedNumber value={current.total} />
        </div>
      </div>

      <div className="h-8" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${current.round}-${current.outcome ?? 'open'}`}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className={`rounded-full px-4 py-1 text-sm font-medium tracking-wide ${
              isWin
                ? 'bg-win/15 text-win ring-1 ring-win/40'
                : isLoss
                  ? 'bg-loss/15 text-loss ring-1 ring-loss/40'
                  : 'text-muted'
            }`}
          >
            {isWin
              ? `Correct! ${current.bet} paid off (+${current.scoreDelta})`
              : isLoss
                ? `Missed! The bet on ${current.bet} lost`
                : 'Opening hand. Place your bet'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
