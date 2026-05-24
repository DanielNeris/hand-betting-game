import { AnimatePresence, motion } from 'framer-motion'
import type { Tile } from '@/lib/game'
import { tileFace } from './tileDisplay'

type Size = 'lg' | 'sm'

interface TileCardProps {
  tile: Tile;
  value: number;
  size?: Size;
  /** +1 / −1 floated over a non-number tile whose type value just changed. */
  delta?: number;
}

const SIZES: Record<Size, { card: string; value: string; glyph: string; cap: string }> = {
  lg: {
    card: 'w-[4.75rem] h-[6.5rem] sm:w-[5.5rem] sm:h-[7.75rem]',
    value: 'text-3xl sm:text-4xl',
    glyph: 'text-2xl sm:text-[1.7rem]',
    cap: 'text-[0.58rem] sm:text-[0.65rem]',
  },
  sm: { card: 'w-10 h-[3.5rem]', value: 'text-base', glyph: 'text-xs', cap: 'hidden' },
}

export function TileCard({ tile, value, size = 'lg', delta }: TileCardProps) {
  const s = SIZES[size]
  const face = tileFace(tile)

  return (
    <div
      role="img"
      aria-label={`${face.label}, value ${value}`}
      className={`relative ${s.card} flex flex-col items-center justify-between rounded-tile bg-linear-to-b from-tile to-tile-edge py-1.5 text-ink shadow-tile ring-1 ring-ink/10`}
    >
      <span className="pointer-events-none absolute inset-[3px] rounded-[0.7rem] ring-1 ring-ink/10" />

      <span className={`font-display ${s.value} leading-none tabular`}>{value}</span>
      <span className={`${face.accent} ${s.glyph} leading-none`} aria-hidden>
        {face.glyph}
      </span>
      <span className={`${s.cap} uppercase tracking-[0.14em] text-ink-soft`} aria-hidden>
        {face.sub}
      </span>

      <AnimatePresence>
        {delta !== undefined && delta !== 0 && (
          <motion.span
            key={`${tile.id}-${delta}`}
            initial={{ opacity: 0, y: 4, scale: 0.6 }}
            animate={{ opacity: 1, y: -10, scale: 1 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`absolute -right-2 -top-2 rounded-full px-1.5 py-0.5 text-xs font-semibold shadow-md ${
              delta > 0 ? 'bg-win text-night' : 'bg-loss text-fg'
            }`}
          >
            {delta > 0 ? `+${delta}` : delta}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
