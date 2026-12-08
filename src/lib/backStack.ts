/** A screen or panel that Back closes. */
export type Layer = { close: () => void }

type HistoryLike = Pick<History, 'state' | 'pushState' | 'go'>

function depthOf(state: unknown): number {
  const depth = typeof state === 'object' && state !== null && 'depth' in state ? state.depth : 0
  return typeof depth === 'number' ? depth : 0
}

/**
 * Keeps one browser history entry per open layer, so the phone's Back button or swipe closes the top
 * one instead of the app. Entries are added when a layer opens and not again after a Back, because
 * Chrome skips entries that were added without a tap.
 *
 * `schedule` runs the sync after the current update, so that closing one layer and opening another at
 * the same time leaves the history alone.
 */
export function createBackStack(history: HistoryLike, schedule: (sync: () => void) => void) {
  const layers: Layer[] = []
  let depth = depthOf(history.state)
  let scheduled = false
  // history.go() answers later, with a popstate that is ours and not the person's.
  let leaving = false

  function sync() {
    scheduled = false
    if (leaving) return
    while (depth < layers.length) history.pushState({ depth: ++depth }, '')
    if (depth > layers.length) {
      leaving = true
      history.go(layers.length - depth)
    }
  }

  function requestSync() {
    if (scheduled) return
    scheduled = true
    schedule(sync)
  }

  return {
    /**
     * After a reload the history still has the old entries. Call this when the app has opened what it
     * restores: those layers take over their entries, and the rest are dropped.
     */
    dropLeftovers: requestSync,

    open(layer: Layer): () => void {
      layers.push(layer)
      requestSync()
      return () => {
        layers.splice(layers.indexOf(layer), 1)
        requestSync()
      }
    },

    handlePopState(state: unknown): void {
      const before = depth
      depth = depthOf(state)
      if (leaving) leaving = false
      else if (depth < before) {
        // A copy from the top down, as closing a layer takes it out of the list.
        for (const layer of layers.slice(depth).reverse()) layer.close()
      }
      requestSync()
    },
  }
}
