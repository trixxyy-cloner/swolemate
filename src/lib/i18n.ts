import { EN } from '../data/en.ts'

export type Language = 'sv' | 'en'
/** The Swedish text is the key. */
export type TextKey = keyof typeof EN

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'sv', label: 'Svenska' },
  { id: 'en', label: 'English' },
]

const STORAGE_KEY = 'swolemate.language'

// Module level rather than React context, because the logic in lib/ writes texts too. The app remounts
// its screens when the language changes (see App.tsx), so nothing keeps showing the old one.
let current: Language = 'sv'

export function isLanguage(value: unknown): value is Language {
  return value === 'sv' || value === 'en'
}

export function getLanguage(): Language {
  return current
}

export function setLanguage(language: Language): void {
  current = language
}

/** Kept on the phone too, for the sign-in screen and until Firestore has answered. */
export function readStoredLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY)
  return isLanguage(stored) ? stored : 'sv'
}

export function storeLanguage(language: Language): void {
  localStorage.setItem(STORAGE_KEY, language)
}

/** The text in the chosen language, with `{name}` replaced by `values.name`. */
export function t(key: TextKey, values: Record<string, string | number> = {}): string {
  const text: string = current === 'sv' ? key : EN[key]
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder))
}

/** For dates and numbers; British English, as it shares the day-month order and the 24-hour clock. */
export function locale(): string {
  return current === 'sv' ? 'sv-SE' : 'en-GB'
}

/** "82,4" in Swedish, "82.4" in English. */
export function decimal(n: number | string): string {
  return current === 'sv' ? String(n).replace('.', ',') : String(n)
}
