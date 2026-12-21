import { doc, setDoc, type DocumentReference } from 'firebase/firestore'
import { db } from './firebase.ts'
import { decimal, isLanguage, type Language } from './i18n.ts'
import { isThemeChoice, type ThemeChoice } from './theme.ts'
import { parseWeightSteps, type WeightStep } from './weightStep.ts'

export type Targets = { trainingKcal: number; restKcal: number; protein: number; carbs: number; fat: number }

export type Profile = {
  theme: ThemeChoice
  /** Null until chosen; the phone's stored choice is used then. */
  language: Language | null
  goalWeightKg: number | null
  proteinOnly: boolean
  /** Whether the rest timer starts after each set. */
  restTimer: boolean
  /** How much − and + change the weight, by exercise id; only where it was chosen. */
  weightSteps: Record<string, WeightStep>
  targets: Targets
}

export const DEFAULT_PROFILE: Profile = {
  theme: 'dark',
  language: null,
  goalWeightKg: null,
  proteinOnly: false,
  restTimer: true,
  weightSteps: {},
  targets: { trainingKcal: 2500, restKcal: 2200, protein: 150, carbs: 250, fat: 70 },
}

export const LIMITS = {
  kcal: [800, 6000],
  protein: [0, 400],
  carbs: [0, 800],
  fat: [0, 300],
  weight: [30, 300],
} as const

type Range = readonly [number, number]

const TARGET_LIMITS: Record<keyof Targets, Range> = {
  trainingKcal: LIMITS.kcal,
  restKcal: LIMITS.kcal,
  protein: LIMITS.protein,
  carbs: LIMITS.carbs,
  fat: LIMITS.fat,
}

function inRange(value: unknown, [min, max]: Range): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Reads a stored profile field by field, so one bad or missing value never breaks the rest. */
export function parseProfile(data: unknown): Profile {
  const raw = isRecord(data) ? data : {}
  const rawTargets = isRecord(raw.targets) ? raw.targets : {}
  const targets = { ...DEFAULT_PROFILE.targets }
  for (const key of Object.keys(TARGET_LIMITS) as (keyof Targets)[]) {
    const value = rawTargets[key]
    if (inRange(value, TARGET_LIMITS[key])) targets[key] = value
  }
  return {
    theme: isThemeChoice(raw.theme) ? raw.theme : DEFAULT_PROFILE.theme,
    language: isLanguage(raw.language) ? raw.language : null,
    goalWeightKg: inRange(raw.goalWeightKg, LIMITS.weight) ? raw.goalWeightKg : null,
    proteinOnly: raw.proteinOnly === true,
    restTimer: raw.restTimer !== false,
    weightSteps: parseWeightSteps(raw.weightSteps),
    targets,
  }
}

/** What the person typed, as a number within the limits, or null when it can't be saved. */
export function parseGoalInput(text: string, limits: Range): number | null {
  const trimmed = text.trim()
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return null
  const value = Number(trimmed.replace(',', '.'))
  return inRange(value, limits) ? value : null
}


export type GoalInput = { ok: true; value: number | null } | { ok: false }

/** Like parseGoalInput, but an optional goal (target weight) may be emptied to remove it. */
export function readGoalInput(text: string, limits: Range, optional: boolean): GoalInput {
  if (optional && text.trim() === '') return { ok: true, value: null }
  const value = parseGoalInput(text, limits)
  return value === null ? { ok: false } : { ok: true, value }
}

export function formatGoal(value: number | null): string {
  return value === null ? '' : decimal(value)
}

export function profileDoc(uid: string): DocumentReference {
  return doc(db, 'users', uid)
}

/**
 * Merges, so saving one goal never overwrites the others (nested targets and weight steps included). Offline the write
 * waits for signal; Firestore already shows it locally, so it is never awaited.
 */
export function saveProfile(uid: string, patch: Partial<Profile> | { targets: Partial<Targets> }): void {
  setDoc(profileDoc(uid), patch, { merge: true }).catch((error: unknown) => console.error('Could not save profile', error))
}
