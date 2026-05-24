import { motion } from 'framer-motion'
import type { TileValues } from '@/lib/game'
import { nonNumberTypeKeys, TILE_VALUE_CEILING } from '@/lib/game'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Panel } from '@/components/ui/Panel'
import { typeKeyLabel } from './tileDisplay'

interface GameStatsProps {
  score: number;
  streak: number;
  multiplier: number;
  bestStreak: number;
  tileValues: TileValues;
  changedTypeKeys: string[];
}

/** A non-number tile type's evolving value, with a gauge toward the 0/10 limits. */
function LedgerRow({
  typeKey,
  value,
  changed,
}: {
  typeKey: string;
  value: number;
  changed: boolean;
}) {
  const { glyph, name, accent } = typeKeyLabel(typeKey)
  const danger = value <= 2 || value >= 8
  const pct = (value / TILE_VALUE_CEILING) * 100

  return (
    <motion.div
      animate={changed ? { scale: [1, 1.06, 1] } : {}}
      transition={{ duration: 0.4 }}
      className="flex items-center gap-2"
    >
      <span className={`${accent} w-5 text-center text-lg leading-none`} aria-hidden>
        {glyph}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between">
          <span className="truncate text-xs text-ivory-300">{name}</span>
          <span
            className={`font-display text-sm tabular ${danger ? 'text-loss' : 'text-ivory'}`}
            title={`${name} value`}
          >
            {value}
          </span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-felt-950/70">
          <div
            className={`h-full rounded-full ${danger ? 'bg-loss' : 'bg-jade-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}

export function GameStats({
  score,
  streak,
  multiplier,
  bestStreak,
  tileValues,
  changedTypeKeys,
}: GameStatsProps) {
  return (
    <Panel title="Score">
      <div className="flex items-end justify-between">
        <div>
          <div className="font-display text-4xl text-gold-300 text-shadow-deep">
            <AnimatedNumber value={score} />
          </div>
          <p className="mt-1 text-xs text-ivory-300">
            Streak {streak} · best {bestStreak}
          </p>
        </div>
        <div className="rounded-lg bg-felt-950/50 px-3 py-2 text-center ring-1 ring-gold-500/20">
          <div className="font-display text-2xl text-ivory tabular">×{multiplier}</div>
          <p className="text-[0.6rem] uppercase tracking-widest text-ivory-300">Next win</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-[0.7rem] uppercase tracking-[0.2em] text-gold-300/80">
          Tile values <span className="text-ivory-300/60">· reach 0 or 10 to end</span>
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {nonNumberTypeKeys().map((key) => (
            <LedgerRow
              key={key}
              typeKey={key}
              value={tileValues[key]}
              changed={changedTypeKeys.includes(key)}
            />
          ))}
        </div>
      </div>
    </Panel>
  )
}
