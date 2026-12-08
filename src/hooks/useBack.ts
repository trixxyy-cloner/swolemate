import { useEffect, useLayoutEffect, useRef } from 'react'
import { createBackStack } from '../lib/backStack.ts'

const stack = createBackStack(window.history, (sync) => setTimeout(sync, 0))

// The screens look after their own scroll position, see useScreenScroll.
window.history.scrollRestoration = 'manual'

window.addEventListener('popstate', (event) => {
  // Fields save when they lose focus, which does not happen by itself when the screen just disappears.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  stack.handlePopState(event.state)
})

/** While `active`, the phone's Back button or swipe calls `onBack`, which must close what is open. */
export function useBack(onBack: () => void, active = true): void {
  const latest = useRef(onBack)
  useEffect(() => {
    latest.current = onBack
  })

  // A layout effect, so a closed layer is gone before the history is synced.
  useLayoutEffect(() => {
    if (!active) return
    return stack.open({ close: () => latest.current() })
  }, [active])
}

/** For the app's outermost screens: tidies the history once what a reload restores is open again. */
export function useBackAfterReload(): void {
  useEffect(() => stack.dropLeftovers(), [])
}
