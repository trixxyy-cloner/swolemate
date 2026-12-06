import { useEffect } from 'react'
import { applyTheme, resolveTheme, type ThemeChoice } from '../lib/theme.ts'

const darkQuery = '(prefers-color-scheme: dark)'

/** Applies the choice, and keeps following the phone while the choice is "system". */
export function useTheme(choice: ThemeChoice): void {
  useEffect(() => {
    const media = window.matchMedia(darkQuery)
    const update = () => applyTheme(resolveTheme(choice, media.matches))
    update()
    if (choice !== 'system') return
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [choice])
}
