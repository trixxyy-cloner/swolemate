/**
 * Calls back when the browser shows the page from its back/forward cache, e.g. after
 * swiping back from Google's sign-in page, when React state is restored as it was.
 */
export function onPageRestored(target: EventTarget, callback: () => void): () => void {
  const listener = (event: Event) => {
    if ((event as PageTransitionEvent).persisted) callback()
  }
  target.addEventListener('pageshow', listener)
  return () => target.removeEventListener('pageshow', listener)
}
