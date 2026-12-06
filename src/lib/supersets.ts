// A superset is a run of neighbouring exercises sharing the same supersetGroup number.
type Grouped = { supersetGroup: number | null }

/** A group with only one exercise left is no superset. */
export function normalizeGroups<T extends Grouped>(items: T[]): T[] {
  const counts = new Map<number, number>()
  for (const { supersetGroup } of items) {
    if (supersetGroup !== null) counts.set(supersetGroup, (counts.get(supersetGroup) ?? 0) + 1)
  }
  return items.map((item) =>
    item.supersetGroup !== null && (counts.get(item.supersetGroup) ?? 0) < 2 ? { ...item, supersetGroup: null } : item,
  )
}

/** Joins exercise `index` with the next one, or splits the superset between them if they already share one. */
export function toggleSupersetWithNext<T extends Grouped>(items: T[], index: number): T[] {
  const next = items.map((item) => ({ ...item }))
  const current = next[index]
  const following = next[index + 1]
  if (!current || !following) return next
  const freshGroup = Math.max(0, ...next.map((i) => i.supersetGroup ?? 0)) + 1

  if (current.supersetGroup !== null && current.supersetGroup === following.supersetGroup) {
    const split = current.supersetGroup
    for (let j = index + 1; j < next.length && next[j]!.supersetGroup === split; j++) next[j]!.supersetGroup = freshGroup
    return normalizeGroups(next)
  }

  const group = current.supersetGroup ?? freshGroup
  const joining = following.supersetGroup
  current.supersetGroup = group
  if (joining === null) following.supersetGroup = group
  else for (const item of next) if (item.supersetGroup === joining) item.supersetGroup = group
  return normalizeGroups(next)
}
