import { useEffect } from 'react'

/** Keeps the screen on while the component is shown, so the phone does not lock between sets. */
export function useWakeLock(): void {
  useEffect(() => {
    // Missing in older browsers, whatever the types say.
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let stopped = false

    async function request() {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (stopped) void next.release()
        else lock = next
      } catch {
        // Refused, for example in battery saver; the screen then turns off as usual.
      }
    }

    // The phone drops the lock when the app is left, so it is asked for again on return.
    const onVisible = () => void request()
    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
    }
  }, [])
}
