import '@testing-library/jest-dom/vitest'
import { MotionGlobalConfig } from 'framer-motion'

// Make Framer Motion animations resolve instantly under test so assertions are
// deterministic and not racing a requestAnimationFrame loop.
MotionGlobalConfig.skipAnimations = true

/**
 * Install a deterministic, in-memory `localStorage`.
 *
 * Some environments (notably Node's experimental Web Storage, which logs
 * "--localstorage-file was provided without a valid path") expose a global
 * `localStorage` that isn't functional and shadows jsdom's. Forcing our own
 * implementation onto both `globalThis` and `window` keeps the leaderboard
 * tests independent of the ambient runtime.
 */
const createMemoryStorage = (): Storage => {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => void map.delete(key),
    setItem: (key: string, value: string) => void map.set(key, String(value)),
  } as unknown as Storage
}

const memoryStorage = createMemoryStorage()
for (const target of new Set<object>([globalThis, window])) {
  try {
    Object.defineProperty(target, 'localStorage', {
      value: memoryStorage,
      configurable: true,
      writable: true,
    })
  } catch {
    (target as { localStorage: Storage }).localStorage = memoryStorage
  }
}

/**
 * jsdom doesn't implement matchMedia, which Framer Motion's `useReducedMotion`
 * relies on. We stub it to report "reduce" so animations resolve instantly and
 * tests stay deterministic (no rAF-driven state churn).
 */
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}
