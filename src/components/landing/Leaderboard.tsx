import { motion } from 'framer-motion'
import type { LeaderboardEntry } from '@/lib/storage/leaderboard'
import { Panel } from '@/components/ui/Panel'

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  highlightId?: string | null;
}

const RANK_ACCENT = ['text-gold-300', 'text-ivory', 'text-ivory-300']

export function Leaderboard({ entries, highlightId }: LeaderboardProps) {
  return (
    <Panel title="Leaderboard · Top 5">
      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-ivory-300/70">
          No scores yet. Win a few rounds and claim the top spot.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {entries.map((entry, i) => {
            const highlighted = entry.id === highlightId
            return (
              <motion.li
                key={entry.id}
                initial={highlighted ? { scale: 0.96, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ${
                  highlighted
                    ? 'bg-gold-400/15 ring-gold-400/50'
                    : 'bg-felt-950/40 ring-gold-500/10'
                }`}
              >
                <span className={`w-6 font-display text-lg tabular ${RANK_ACCENT[i] ?? 'text-ivory-300'}`}>
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ivory">{entry.name}</p>
                  <p className="text-[0.7rem] text-ivory-300/70">{entry.rounds} rounds</p>
                </div>
                <span className="font-display text-xl text-gold-300 tabular">{entry.score}</span>
              </motion.li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}
