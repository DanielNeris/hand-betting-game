import type { Dragon, Suit, Tile, Wind } from '@/lib/game'

export interface TileFace {
  glyph: string;
  sub: string;
  label: string;
  accent: string;
}

const SUIT_META: Record<Suit, { glyph: string; name: string; short: string; accent: string }> = {
  bamboo: { glyph: '竹', name: 'Bamboo', short: 'Bamboo', accent: 'text-win' },
  circles: { glyph: '筒', name: 'Circles', short: 'Circles', accent: 'text-primary' },
  characters: { glyph: '萬', name: 'Characters', short: 'Chars', accent: 'text-loss' },
}

const WIND_META: Record<Wind, { glyph: string; name: string; short: string }> = {
  east: { glyph: '東', name: 'East Wind', short: 'East' },
  south: { glyph: '南', name: 'South Wind', short: 'South' },
  west: { glyph: '西', name: 'West Wind', short: 'West' },
  north: { glyph: '北', name: 'North Wind', short: 'North' },
}

const DRAGON_META: Record<Dragon, { glyph: string; name: string; short: string; accent: string }> = {
  red: { glyph: '中', name: 'Red Dragon', short: 'Red', accent: 'text-loss' },
  green: { glyph: '發', name: 'Green Dragon', short: 'Green', accent: 'text-win' },
  white: { glyph: '白', name: 'White Dragon', short: 'White', accent: 'text-primary' },
}

export function tileFace(tile: Tile): TileFace {
  switch (tile.kind) {
    case 'number': {
      const meta = SUIT_META[tile.suit]
      return { glyph: meta.glyph, sub: meta.short, label: `${tile.rank} of ${meta.name}`, accent: meta.accent }
    }
    case 'wind': {
      const meta = WIND_META[tile.face]
      return { glyph: meta.glyph, sub: meta.short, label: meta.name, accent: 'text-ink' }
    }
    case 'dragon': {
      const meta = DRAGON_META[tile.face]
      return { glyph: meta.glyph, sub: meta.short, label: meta.name, accent: meta.accent }
    }
  }
}

export function typeKeyLabel(typeKey: string): { glyph: string; name: string; accent: string } {
  const [kind, face] = typeKey.split(':')
  if (kind === 'wind') {
    const meta = WIND_META[face as Wind]
    return { glyph: meta.glyph, name: meta.short, accent: 'text-fg' }
  }
  const meta = DRAGON_META[face as Dragon]
  return { glyph: meta.glyph, name: meta.short, accent: meta.accent }
}
