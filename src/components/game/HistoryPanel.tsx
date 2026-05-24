import { AnimatePresence, motion } from 'framer-motion'
import type { RoundRecord } from '@/lib/game'
import { Panel } from '@/components/ui/Panel'
import { TileCard } from './TileCard'

interface HistoryPanelProps {
  history: RoundRecord[]
}

function OutcomeChip({ outcome }: { outcome: RoundRecord['outcome'] }) {
  if (!outcome) {
    return (
      <span className="rounded-full bg-felt-950/60 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-ivory-300">
        Opening
      </span>
    )
  }
  const win = outcome === 'win'
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider ${
        win ? 'bg-win/20 text-win' : 'bg-loss/20 text-loss'
      }`}
    >
      {win ? 'Won' : 'Lost'}
    </span>
  )
}

/** Previous hands, most recent first - smaller tiles with totals and outcomes. */
export function HistoryPanel({ history }: HistoryPanelProps) {
  const rounds = [...history].reverse()

  return (
    <Panel title="History">
      {rounds.length === 0 ? (
        <p className="py-6 text-center text-sm text-ivory-300/70">
          No rounds yet. Place your first bet to start the record.
        </p>
      ) : (
        <ul className="flex max-h-[19rem] flex-col gap-2.5 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {rounds.map((round) => (
              <motion.li
                key={round.round}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-3 rounded-xl bg-felt-950/40 p-2.5 ring-1 ring-gold-500/10"
              >
                <div className="flex gap-1">
                  {round.hand.map((tile, i) => (
                    <TileCard key={tile.id} tile={tile} value={round.values[i]} size="sm" />
                  ))}
                </div>
                <div className="ml-auto text-right">
                  <div className="flex items-center justify-end gap-2">
                    {round.bet && (
                      <span className="text-xs text-ivory-300" aria-label={`bet ${round.bet}`}>
                        {round.bet === 'higher' ? '▲' : '▼'}
                      </span>
                    )}
                    <OutcomeChip outcome={round.outcome} />
                  </div>
                  <div className="mt-1 font-display text-lg text-ivory tabular">{round.total}</div>
                  {round.scoreDelta > 0 && (
                    <div className="text-[0.65rem] text-gold-300">+{round.scoreDelta}</div>
                  )}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </Panel>
  )
}
