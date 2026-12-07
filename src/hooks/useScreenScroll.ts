import { useLayoutEffect, useRef } from 'react'

/** Opens every screen at the top, and returns to the same place in the tab's start screen ('home'). */
export function useScreenScroll(screen: string): void {
  const homePosition = useRef(0)

  useLayoutEffect(() => {
    if (screen !== 'home') {
      window.scrollTo(0, 0)
      return
    }
    window.scrollTo(0, homePosition.current)
    const remember = () => {
      homePosition.current = window.scrollY
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [screen])
}
