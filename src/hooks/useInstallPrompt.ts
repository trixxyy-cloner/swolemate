import { useSyncExternalStore } from 'react'
import { canPromptInstall, subscribeInstallPrompt } from '../lib/install.ts'

/** True when the browser lets us open its install dialog (Android Chrome). */
export function useCanPromptInstall(): boolean {
  return useSyncExternalStore(subscribeInstallPrompt, canPromptInstall)
}
