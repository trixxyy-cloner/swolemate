import { useEffect, useState } from 'react'
import { t } from '../lib/i18n.ts'
import { PULL_THRESHOLD, pullDistance } from '../lib/pull.ts'

/**
 * Pull down at the top of a tab to reload the app. Only for the installed app on iPhone: browsers and
 * Android have this built in.
 */
export function PullToRefresh() {
  const [distance, setDistance] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    let start: { x: number; y: number } | null = null
    let pulled = 0

    const move = (next: number) => {
      pulled = next
      setDistance(next)
    }
    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0]
      // Panels and full-screen pickers are fixed and scroll by themselves.
      const inPanel = event.target instanceof Element && event.target.closest('.fixed') !== null
      start = touch && event.touches.length === 1 && window.scrollY <= 0 && !inPanel ? { x: touch.clientX, y: touch.clientY } : null
      move(0)
    }
    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!start || !touch) return
      const next = pullDistance(start, { x: touch.clientX, y: touch.clientY })
      // A movement that began as something else does not turn into a pull.
      if (next === null && pulled === 0) start = null
      move(next ?? 0)
    }
    const onEnd = () => {
      if (start && pulled >= PULL_THRESHOLD) {
        // Fields save when they lose focus.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        setRefreshing(true)
      }
      start = null
      move(0)
    }
    const onCancel = () => {
      start = null
      move(0)
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onCancel)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onCancel)
    }
  }, [])

  useEffect(() => {
    if (!refreshing) return
    // The pause gives what was just saved time to reach the phone's storage.
    const reload = setTimeout(() => window.location.reload(), 400)
    return () => clearTimeout(reload)
  }, [refreshing])

  if (!refreshing && distance === 0) return null

  const progress = refreshing ? 1 : Math.min(1, distance / PULL_THRESHOLD)
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-10 flex justify-center"
      style={{ opacity: progress, transform: `translateY(${progress * 24 - 12}px)` }}
    >
      <div className="rounded-full bg-surface p-2 shadow-md">
        <div
          className={`size-6 rounded-full border-3 border-line ${progress === 1 ? 'border-t-plate-blue' : 'border-t-steel'} ${refreshing ? 'animate-spin' : ''}`}
          style={refreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }}
        />
      </div>
      {refreshing && <span className="sr-only">{t('Laddar')}</span>}
    </div>
  )
}
