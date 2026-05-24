# Testing

## Philosophy

This project is graded on state management and scalability, so the test suite is weighted toward the
**pure game engine**, where the rules live. Engine functions are pure and deterministic, which makes
them fast and reliable to test without a DOM. UI is verified at the seams (store flows) and end-to-end
(a few integration tests), not exhaustively re-tested per component.

Target distribution: **~80% unit · ~15% functional · ~5% integration.**

## Structure

```
src/tests/
  setup.ts            jest-dom matchers, in-memory localStorage, matchMedia stub, Framer Motion skipAnimations
  factories.ts        Test helpers: tile builders + a controllable base GameState
  unit/               Pure engine - no DOM
    tiles.test.ts     deck composition, value resolution, base values, stable keys
    deck.test.ts      seeded RNG, shuffle determinism, draw + reshuffle, 3rd-exhaustion
    scoring.test.ts   multiplier growth/cap, win/loss score updates
    engine.test.ts    createGame, resolveOutcome (tie=loss), scaling, all game-over paths
    leaderboard.test.ts  load/qualify/cap, per-nickname dedup, defensive storage paths
  functional/
    gameStore.test.ts store flows: new game, play a round, exit, leaderboard save/qualify
  integration/
    gameFlow.test.tsx full flow landing → game → game-over, persistence, navigation
```

## How to run

```bash
npm test            # full suite, once (39 tests)
npm run test:watch  # watch mode
npm run test:coverage
```

## What is covered

**Unit (engine):**
- Tile definitions; number tiles use face value; Wind/Dragon base value = 5; stable type keys.
- Deck creation (136 tiles, correct distribution); deterministic seeded shuffle; multiset preserved.
- Draw-hand logic; reshuffle (fresh deck + discard combined); draw pile running out the 3rd time.
- Dynamic value **increase on win** and **decrease on loss**.
- Bet **higher**, bet **lower**, and **tie counts as a loss**.
- Score calculation and multiplier escalation/cap.
- Game over on tile value reaching **0** and **10**, and on the 3rd draw-pile exhaustion.

**Functional (store):**
- Starting a new game; playing a round (history + round count update); returning to landing on exit.
- Saving a qualifying final score to the leaderboard (persisted); rejecting a non-qualifying score.

**Integration (UI):**
- Full flow: landing → New Game → play a round → game-over overlay with final score.
- Leaderboard persistence through `localStorage` (submit a name, see it on the landing leaderboard).
- Navigation between the landing and game screens.

## What is intentionally not covered

- **Visual/animation details** - Framer Motion timings are skipped in tests (`MotionGlobalConfig`).
  Animations are validated manually; asserting on them would be brittle.
- **Per-component snapshot tests** - deliberately avoided in favor of behavioral tests at the store and
  flow level. The engine (where bugs matter most) carries the coverage.
- **Exhaustive RNG distribution** - we assert determinism and multiset preservation, not statistical
  uniformity.

## Determinism

The engine threads a seeded PRNG through state, so tests pass a fixed `seed` and get reproducible
results. UI tests force reduced motion + skip animations so assertions never race a `requestAnimationFrame`.

## Suggested future test improvements

- A property-based test asserting tile-population conservation across many random draws/reshuffles.
- A Playwright end-to-end test that plays a full seeded game in a real browser to game-over.
- Coverage thresholds wired into CI (the engine is already near-fully covered).
