/**
 * Domain types for the Hand Betting Game.
 *
 * These are the single source of truth for game data shapes. The UI and store
 * import from here and never redefine domain shapes.
 */

export type Suit = 'bamboo' | 'circles' | 'characters'
export type Wind = 'east' | 'south' | 'west' | 'north'
export type Dragon = 'red' | 'green' | 'white'

export type TileKind = 'number' | 'wind' | 'dragon'

/** A numbered suit tile (Bamboo/Circles/Characters, ranks 1–9). Value = face rank. */
export interface NumberTile {
  id: string;
  kind: 'number';
  suit: Suit;
  rank: number;
  /** Stable identity for value lookups, e.g. `number:bamboo:5`. */
  typeKey: string;
}

/** A Wind tile (East/South/West/North). Value is dynamic, starts at the base value. */
export interface WindTile {
  id: string;
  kind: 'wind';
  face: Wind;
  /** Stable identity, e.g. `wind:east`. */
  typeKey: string;
}

/** A Dragon tile (Red/Green/White). Value is dynamic, starts at the base value. */
export interface DragonTile {
  id: string;
  kind: 'dragon';
  face: Dragon;
  /** Stable identity, e.g. `dragon:red`. */
  typeKey: string;
}

export type Tile = NumberTile | DragonTile | WindTile

export type BetDirection = 'higher' | 'lower'

/** A round can only win or lose - a tie counts as a loss. */
export type RoundOutcome = 'win' | 'loss'

export type GameStatus = 'idle' | 'playing' | 'gameover'

export type GameOverReason =
  | 'tile-floor' // a tile-type value reached 0
  | 'tile-ceiling' // a tile-type value reached 10
  | 'draw-exhausted' // the draw pile ran out for the 3rd time

/** Evolving values for non-number tile types, keyed by `typeKey`. */
export type TileValues = Record<string, number>

/** An immutable snapshot of one hand on the table and its result. */
export interface RoundRecord {
  /** 0 for the opening hand; 1, 2, 3… for each resolved bet. */
  round: number;
  hand: Tile[];
  /** Value of each tile at draw time (parallel to `hand`). */
  values: number[];
  total: number;
  /** The bet that produced this hand; `null` for the opening hand. */
  bet: BetDirection | null;
  /** The result of that bet; `null` for the opening hand. */
  outcome: RoundOutcome | null;
  /** Points gained from this round (0 on a loss / opening hand). */
  scoreDelta: number;
}

/** The complete, serializable game state produced by the engine. */
export interface GameState {
  status: GameStatus;
  drawPile: Tile[];
  discardPile: Tile[];
  /** The hand currently on the table. */
  current: RoundRecord;
  tileValues: TileValues;
  score: number;
  streak: number;
  bestStreak: number;
  /** Multiplier that the next winning bet will apply. */
  multiplier: number;
  /** Number of resolved bets. */
  rounds: number;
  /** Number of times the draw pile has run out. */
  emptyCount: number;
  /** Resolved hands before the current one, oldest first. */
  history: RoundRecord[];
  /** Tile-type keys whose value changed last round (UI animation hint). */
  changedTypeKeys: string[];
  gameOverReason: GameOverReason | null;
  /** Threaded PRNG state - keeps the engine pure and deterministic. */
  seed: number;
}
