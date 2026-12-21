export const WEIGHT_STEPS = [0.5, 1, 2.5, 5] as const
export type WeightStep = (typeof WEIGHT_STEPS)[number]
export const DEFAULT_WEIGHT_STEP: WeightStep = 2.5

function isWeightStep(value: unknown): value is WeightStep {
  return (WEIGHT_STEPS as readonly unknown[]).includes(value)
}

export function parseWeightSteps(data: unknown): Record<string, WeightStep> {
  if (typeof data !== 'object' || data === null) return {}
  const steps: Record<string, WeightStep> = {}
  for (const [exerciseId, step] of Object.entries(data)) if (isWeightStep(step)) steps[exerciseId] = step
  return steps
}

/** Two decimals, so sums like 13.1 + 0.5 stay clean. */
export function roundKg(kg: number): number {
  return Math.round(kg * 100) / 100
}
