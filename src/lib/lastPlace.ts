import type { Tab } from '../components/BottomNav.tsx'

/** Where in the app the person is. */
export type Place = { tab: Tab; inWorkout: boolean }

const KEY = 'swolemate.place'
const TABS: readonly unknown[] = ['traning', 'kost', 'oversikt', 'profil'] satisfies Tab[]

export function parsePlace(stored: string | null): Place {
  const start: Place = { tab: 'traning', inWorkout: false }
  try {
    const data: unknown = JSON.parse(stored ?? 'null')
    if (typeof data !== 'object' || data === null) return start
    const { tab, inWorkout } = data as Record<string, unknown>
    if (!TABS.includes(tab)) return start
    return { tab: tab as Tab, inWorkout: tab === 'traning' && inWorkout === true }
  } catch {
    return start
  }
}

// Session storage survives a refresh but not closing the app, which then opens at its start as usual.
export function readPlace(): Place {
  try {
    return parsePlace(sessionStorage.getItem(KEY))
  } catch {
    return parsePlace(null)
  }
}

export function storePlace(place: Place): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(place))
  } catch {
    // Without storage a refresh simply starts at the first tab.
  }
}

/** So the next person to sign in starts at the first tab. */
export function forgetPlace(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Nothing was stored either.
  }
}
