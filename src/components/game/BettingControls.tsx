import type { BetDirection } from '@/lib/game'
import { Button } from '@/components/ui/Button'

interface BettingControlsProps {
  prevTotal: number;
  disabled: boolean;
  onBet: (direction: BetDirection) => void;
}

/** The two primary actions: bet the next hand's total Higher or Lower. */
export function BettingControls({ prevTotal, disabled, onBet }: BettingControlsProps) {
  return (
    <div className="w-full max-w-md">
      <p className="mb-3 text-center text-sm text-ivory-300">
        Will the next hand total be higher or lower than{' '}
        <span className="font-display text-gold-300 tabular">{prevTotal}</span>?
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="higher" disabled={disabled} onClick={() => onBet('higher')} aria-label="Bet higher">
          <span aria-hidden>▲</span> Higher
        </Button>
        <Button variant="lower" disabled={disabled} onClick={() => onBet('lower')} aria-label="Bet lower">
          <span aria-hidden>▼</span> Lower
        </Button>
      </div>
    </div>
  )
}
