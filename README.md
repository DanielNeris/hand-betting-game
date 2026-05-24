# Jade & Gold - Hand Betting Game

A higher/lower betting game played with Mahjong tiles. You get a hand of tiles and bet whether the
next hand's total will be higher or lower. Number tiles are worth their face value; Winds and Dragons
have values that drift up and down as you play, and if one of them hits 0 or 10, the game ends.

I built this for a technical assessment. The thing I cared about most was keeping the game rules in a
plain TypeScript engine, separate from the UI, so adding or changing a rule later doesn't mean touching
React.

## Tech stack

| Concern     | Choice                                         |
| ----------- | ---------------------------------------------- |
| Framework   | React 19 + Vite 6                              |
| Language    | TypeScript (strict)                            |
| Styling     | Tailwind CSS v4 (tokens via `@theme`)          |
| State       | Zustand (thin store over a pure engine)        |
| Animation   | Framer Motion                                  |
| Tests       | Vitest + React Testing Library + jsdom         |
| Persistence | localStorage (leaderboard)                     |

No backend, database, or auth - it all runs in the browser.

## Setup

Needs Node 18+ and npm.

```bash
npm install
```

```bash
npm run dev        # http://localhost:5173
npm run build      # type-check, then build to dist/
npm run preview    # serve the production build
```

```bash
npm test           # run the suite once
npm run test:watch
npm run test:coverage
npm run typecheck
npm run lint
```

## Game rules

- **Tiles:** a standard 136-tile set - three suits (Bamboo, Circles, Characters) numbered 1-9, four
  Winds, three Dragons, four copies of each.
- **Hand:** 3 tiles (`HAND_SIZE`). The hand total is the sum of the tile values.
- **Values:** number tiles are their face value (1-9); Winds and Dragons start at 5 and scale (below).
- **Betting:** higher or lower for the next hand's total vs the current one. A tie counts as a loss.
- **Deck:** the Draw and Discard counts are always on screen. When the draw pile can't deal a full hand,
  a fresh deck is combined with the discard pile and shuffled into a new draw pile.
- **Game over:** when any tile value reaches 0 or 10, or the draw pile runs out for the 3rd time.

## Architecture

![Architecture diagram](docs/design-system.svg)

The layers are split so logic, state, and UI stay out of each other's way:

```
src/
  lib/game/        Pure TypeScript engine (no React) - the rules live here
    types.ts       Domain types (Tile, GameState, RoundRecord, ...)
    constants.ts   Every tunable number (hand size, base value, limits, scoring)
    tiles.ts       Tile identity, deck factory, value resolution
    deck.ts        Seeded RNG, shuffle, draw + reshuffle
    scoring.ts     Score / streak / multiplier
    engine.ts      createGame() + placeBet()  <- public API
  lib/storage/     localStorage leaderboard
  store/           Thin Zustand store that delegates to the engine
  components/
    game/          GameBoard, HandView, BettingControls, GameStats, HistoryPanel, GameOverScreen, TileCard
    landing/       LandingPage, Leaderboard
    ui/            Button, Panel, AnimatedNumber
  tests/           unit / functional / integration
```

Dependencies only point one way: `components -> store -> lib`. The engine imports no React or DOM, which
is what keeps it easy to test and safe to extend.

Why a pure engine plus Zustand? The rules are just functions - `(state, input) => newState` - so they're
covered by fast unit tests with no DOM. Randomness runs through a seeded PRNG carried in the state, so a
given seed always plays out the same way, which helps a lot when writing tests or chasing a bug. And when
the onsite asks me to add a feature, a new rule is usually one function or one constant, not a UI rewrite.

## State management

`src/store/gameStore.ts` holds three things: the current `view`, the engine's `GameState`, and the
`leaderboard`. Its actions (`newGame`, `bet`, `exitToLanding`, `submitScore`) just call into the engine
or the storage module - there's no game logic in the store or the components. Components subscribe with
narrow selectors so unrelated updates don't re-render the board.

## Scoring

A streak multiplier rewards consecutive correct bets:

- On a win: `score += handTotal * multiplier`, where `multiplier = min(streak + 1, 5)`, then the streak
  goes up. (First win x1, second x2, ... capped at x5.)
- On a loss or a tie: the streak resets to 0 and you score nothing.

The final score is what gets saved to the top-5 leaderboard in localStorage.

## Dynamic tile scaling

Only Winds and Dragons scale, and the value is tracked per tile type (all Red Dragons share one value).
When a hand resolves, each non-number type in that hand moves +1 on a win or -1 on a loss (once per type,
so a value moves at most 1 per round). Number tiles never change.

Since a type's value keeps climbing or dropping, it can eventually hit the 0/10 limit that ends the game,
which adds a bit of pressure on top of each bet. The current values are shown in the Tile Values panel on
the board.

## Testing

Roughly 80% unit, 15% functional, 5% integration, weighted toward the engine since that's where the logic
is. Full breakdown in [docs/TESTING.md](./docs/TESTING.md). Run with `npm test`.

## AI usage

I used AI to bounce around the initial architecture, organize the task list, and sanity-check edge cases.
The game logic, UI calls, tests, and debugging were written and reviewed by me.

## Notes on assumptions

The brief left a few things open, so I picked: hand size of 3, a tie counts as a loss, non-number values
tracked per tile type, and a streak-multiplier for scoring. They all live in `src/lib/game/constants.ts`
or the engine, so they're easy to change.

## Docs

- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) - colors, type, components, motion, accessibility
- [docs/IMPROVEMENTS.md](./docs/IMPROVEMENTS.md) - architecture notes and what I'd add next
- [docs/TESTING.md](./docs/TESTING.md) - test layout and strategy
- [docs/design-system.svg](./docs/design-system.svg) - architecture diagram (shown above)
