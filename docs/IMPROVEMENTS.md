# Improvements & Notes

## Architecture
- `lib/game` - pure engine, no React/DOM, seeded RNG
- `store` - thin Zustand, delegates to the engine
- `components` - presentational, read via selectors
- `lib/storage` - localStorage leaderboard

## Why it's built this way
- pure engine + thin store -> rules in one tested place; a new rule is a small function change, not a UI rewrite
- one constants file -> rebalancing is a one-line edit
- seeded RNG -> reproducible games, easy to test and debug
- discriminated unions for tiles -> compiler catches missed cases
- stable type keys -> tile identity decoupled from its evolving value
- localStorage only -> no backend needed for the scope

## Where to change things
- limits / scoring weights -> `lib/game/constants.ts`
- new tile type -> `types.ts` + `tiles.ts` + `tileDisplay.ts`
- new bet type -> `BetDirection` + `resolveOutcome` + `BettingControls`
- scoring formula -> `scoring.ts`
- new game-over rule -> engine game-over check + `GameOverReason`
- persist/resume -> store slice + storage helper (state is serializable)

## Future ideas
- resume in-progress game
- undo / replay (engine is pure + seeded)
- SVG tile art instead of glyphs
- sound + haptics
- in-app settings (hand size, difficulty, motion)

## Tech / testing
- `GameBoard` subscribes to the whole state -> split per panel if it grows
- property-based tests for tile conservation
- Playwright e2e (full seeded game)
- coverage thresholds in CI

## Product
- difficulty modes
- daily seeded challenge
- online leaderboard (needs a backend)
- first-run tutorial for tile scaling
- a11y pass + high-contrast theme
