export type LiveList<T> = { items: T[]; loading: boolean }

/** Starts listening and returns how to stop. After `onError` the listener is dead. */
export type Listen<T> = (onItems: (items: T[]) => void, onError: () => void) => () => void

type Entry = {
  list: LiveList<unknown>
  stop: (() => void) | null
  watchers: Set<() => void>
}

const LOADING: LiveList<never> = { items: [], loading: true }

/**
 * Keeps lists live after the screen that asked for them is gone, so a tab opened again has its data at
 * once instead of loading it anew. `closeAll` ends them, when the person signs out.
 */
export function createLiveLists() {
  const entries = new Map<string, Entry>()

  return {
    /** The same object until something changes, as React needs. A key always holds the same type. */
    read<T>(key: string): LiveList<T> {
      return (entries.get(key)?.list as LiveList<T> | undefined) ?? LOADING
    },

    watch<T>(key: string, listen: Listen<T>, onChange: () => void): () => void {
      const entry: Entry = entries.get(key) ?? { list: LOADING, stop: null, watchers: new Set() }
      entries.set(key, entry)
      entry.watchers.add(onChange)

      const update = (list: LiveList<unknown>) => {
        entry.list = list
        for (const watcher of entry.watchers) watcher()
      }
      // Also after an error, so opening the screen again tries again.
      entry.stop ??= listen(
        (items) => update({ items, loading: false }),
        () => {
          entry.stop = null
          update({ ...entry.list, loading: false })
        },
      )
      return () => {
        entry.watchers.delete(onChange)
      }
    },

    closeAll(): void {
      for (const entry of entries.values()) entry.stop?.()
      entries.clear()
    },
  }
}
