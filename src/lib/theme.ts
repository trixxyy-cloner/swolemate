export type ThemeChoice = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'swolemate.theme'

// Same values as --color-bg in index.css; the browser bar should match the page.
const BROWSER_BAR_COLOR: Record<ResolvedTheme, string> = { light: '#F1F2EE', dark: '#14181C' }

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): ResolvedTheme {
  if (choice === 'system') return prefersDark ? 'dark' : 'light'
  return choice
}

export function applyTheme(resolved: ResolvedTheme): void {
  document.documentElement.dataset.theme = resolved
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR_COLOR[resolved])
}

/** Kept on the phone too, so the right theme paints before Firestore has answered. */
export function readStoredTheme(): ThemeChoice {
  const stored = localStorage.getItem(STORAGE_KEY)
  return isThemeChoice(stored) ? stored : 'system'
}

export function storeTheme(choice: ThemeChoice): void {
  localStorage.setItem(STORAGE_KEY, choice)
}
