export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25] as const
export const BAR_KG = 20

/** Plates for one side of the bar, heaviest first. leftover is the part of the total that no plates can make. */
export function platesPerSide(total: number, bar = BAR_KG): { plates: number[]; leftover: number } {
  let side = Math.max(0, (total - bar) / 2)
  const plates: number[] = []
  for (const plate of PLATES) {
    // The small epsilon keeps 2.5 + 1.25 style sums from failing on floating point.
    while (side >= plate - 1e-9) {
      plates.push(plate)
      side -= plate
    }
  }
  return { plates, leftover: Math.round(side * 2 * 100) / 100 }
}
