# Design System - "Jade & Gold"

The look is an art-deco Mahjong parlor: deep jade felt, ivory tiles, engraved gold. I wanted it to feel
like a small finished game rather than a coding demo. The tokens are all declared once in `src/index.css`
under Tailwind v4's `@theme`, so they show up as utilities (`bg-felt-900`, `text-gold-300`, `font-display`)
and stay consistent.

## Color palette

| Token | Hex | Use |
| --- | --- | --- |
| `felt-950` | `#06120c` | App background base |
| `felt-900 / 850 / 800 / 700` | `#0a1c13` -> `#163a2a` | Surfaces, panels, chips |
| `jade-600 / 500 / 400` | `#1c6f50` -> `#45a87f` | "Higher" action, gauges, accents |
| `gold-200 / 300 / 400 / 500` | `#f4e7bd` -> `#b08d2a` | Primary actions, headings, score |
| `ivory / ivory-200 / ivory-300` | `#f4ecd6` -> `#ddcda3` | Tile faces, body text |
| `ink / ink-soft` | `#1d2a23 / #56655b` | Text on ivory tiles |
| `win` | `#57b98c` | Winning feedback |
| `loss` | `#d4694f` | Losing feedback, danger, "Lower" action |

Mostly jade with gold used sparingly, so the gold stands out instead of turning into noise. Suit glyphs
are color-coded (Bamboo = jade, Circles = blue, Characters/Red Dragon = red).

## Typography

- Display: `Marcellus` (`--font-display`), a deco-ish serif for titles, the score, tile values, totals.
- Body/UI: `Jost` (`--font-body`), a geometric sans for everything else.
- Numbers use `tabular-nums` (`.tabular`) so they don't jitter while animating.
- Both come from Google Fonts in `index.css` - no system/Inter defaults.

## Spacing

Tailwind's default 4px scale. Cards/panels use `p-5`-`p-7`, tile rows use `gap-3/4`, and there's plenty
of room around the current hand since that's the focal point. Layouts cap at `max-w-5xl/6xl` and center.

## Border radius

| Token | Value | Use |
| --- | --- | --- |
| `--radius-tile` | `0.85rem` | Tile cards |
| `--radius-card` | `1.25rem` | Panels, modals |
| `xl` / `lg` (Tailwind) | - | Buttons, chips |

## Shadows / elevation

| Token | Use |
| --- | --- |
| `--shadow-tile` | Ivory tiles: inset highlight + soft drop shadow (bevel) |
| `--shadow-card` | Panels and the game-over modal |
| `--shadow-gold` | Glow under primary gold buttons |

There's also a low-opacity SVG film-grain overlay and a couple of radial gradients on `body` for some
depth.

## Buttons (`components/ui/Button.tsx`)

| Variant | Look | Use |
| --- | --- | --- |
| `primary` | Gold gradient, gold glow | New Game, Save, Play Again |
| `secondary` | Felt with gold ring | Back to Landing |
| `ghost` | Transparent, hairline ring | Exit |
| `higher` | Jade gradient | Bet Higher |
| `lower` | Terracotta-red gradient | Bet Lower |

They all share a hover lift (`-translate-y-0.5`), an active press (`scale-98`), disabled dimming, and a
gold focus ring.

## Panels (`components/ui/Panel.tsx`)

A framed surface: `felt-850/70` with a gold hairline ring, `--shadow-card`, and an optional uppercase
title underlined by a gold gradient rule (`.rule-gold`). Used for Score, History, Leaderboard, How-to-play.

## Tile cards (`components/game/TileCard.tsx`)

- Portrait ivory card with a gradient face, an inner frame, and the `--shadow-tile` bevel.
- Shows the value large (display font), the Mahjong glyph (color-coded), and a short Latin caption
  ("East", "Red", "Bamboo") so it's readable without knowing the tiles.
- Two sizes: `lg` for the current hand, `sm` for history. A `+1` / `-1` badge floats over a non-number
  tile when its value changes.
- `role="img"` with a full `aria-label` like "East Wind, value 5".

## Motion (Framer Motion)

| Moment | Motion |
| --- | --- |
| Screen change (landing <-> game) | Fade + slide |
| New hand | Staggered deal-in + flip (`rotateY`) |
| Round result | Win/loss glow + outcome banner; score count-up |
| Tile value change | Floating `+/-1` badge, ledger row pulse |
| History entry | Slide/fade in on add |
| Game over | Backdrop fade + modal spring |

Animations are short (150-500ms) and never block input. A global `<MotionConfig reducedMotion="user">`
plus a CSS `prefers-reduced-motion` block respect the user's setting, and tests skip animations.

## Responsive

Mobile-first. The board is one column on small screens and a 3/2 split (`lg:grid-cols-5`) on desktop -
hand and bets on the left, stats and history on the right. The landing is one column on mobile, two on
`lg`. Checked from ~360px to 1440px without overflow.

## Accessibility

- Real landmarks (`main`, `header`, `section`, `ol/ul`), real `<button>`s, a labeled `<form>`.
- Gold `:focus-visible` outline on everything interactive.
- Round results sit in an `aria-live="polite"` region; tiles have `aria-label`s.
- Reduced motion is respected.
- Color is never the only signal - outcomes use color plus text and motion.
