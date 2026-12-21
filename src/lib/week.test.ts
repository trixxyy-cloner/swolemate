import { describe, expect, it } from 'vitest'
import type { CardioSession } from './cardio.ts'
import type { MealDay } from './meals.ts'
import { DEFAULT_PROFILE } from './profile.ts'
import { dietStreak, mondayOf, trainingStreak, weekNumber, weekStats, weekSummary } from './week.ts'
import type { Workout } from './workout.ts'

const meal = (date: string, kcal: number, protein = 100): MealDay => ({
  date,
  trainingDay: null,
  entries: [
    { id: date, meal: 'lunch', kind: 'recipe', refId: 'r', name: 'Mat', per: { kcal, protein, carbs: 0, fat: 0 }, amount: 1, createdAt: 0 },
  ],
})

const workout = (date: string, weight: number): Workout => {
  const startedAt = new Date(`${date}T18:00:00`).getTime()
  return {
    id: date,
    name: 'Push',
    templateId: null,
    startedAt,
    finishedAt: startedAt + 1,
    restSeconds: 90,
    exercises: [
      {
        exerciseId: 'x',
        plannedSets: 1,
        plannedReps: 10,
        supersetGroup: null,
        sets: [{ weight, reps: 10, rpe: null, warmup: false }],
      },
    ],
  }
}

const run = (date: string): CardioSession => ({
  id: date,
  activity: 'treadmill',
  at: new Date(`${date}T18:00:00`).getTime(),
  minutes: 30,
  effort: { kind: 'speed', kmh: 10, incline: 0 },
  weightKg: 80,
})

describe('cardio', () => {
  const { targets } = DEFAULT_PROFILE
  const stats = weekStats('2026-12-07', '2026-12-10', [], [], targets, [run('2026-12-08'), run('2026-12-06')])

  it('counts in its own week but does not make a training day', () => {
    expect(stats.workouts).toBe(1)
    expect(stats.cardio.minutes).toBe(30)
    expect(stats.days.every((d) => !d.trainingDay && d.kcalTarget === targets.restKcal)).toBe(true)
    expect(weekSummary(stats, '2026-12-10', null, 150, false)).toEqual(['Du tränade 1 gång.', 'Motion: 30 min, ≈ 442 kcal.'])
  })

  it('keeps the training streak going', () => {
    expect(trainingStreak([workout('2026-11-30', 1)], '2026-12-10', [run('2026-12-08')])).toBe(2)
  })
})

describe('weekNumber and mondayOf', () => {
  it('follows the Swedish (ISO) weeks around New Year', () => {
    expect(weekNumber('2026-12-07')).toBe(50)
    expect(weekNumber('2027-01-01')).toBe(53)
    expect(weekNumber('2027-01-04')).toBe(1)
    expect(weekNumber('2024-12-30')).toBe(1)
  })

  it('finds the Monday, also across a daylight saving switch', () => {
    expect(mondayOf('2026-12-13')).toBe('2026-12-07')
    expect(mondayOf('2026-12-07')).toBe('2026-12-07')
    expect(mondayOf('2026-10-25')).toBe('2026-10-19')
    expect(mondayOf('2026-03-29')).toBe('2026-03-23')
  })
})

describe('weekStats', () => {
  const { targets } = DEFAULT_PROFILE
  // Monday 7 to Sunday 13 December; today is Wednesday.
  const stats = (meals: MealDay[], workouts: Workout[], today = '2026-12-09') =>
    weekStats('2026-12-07', today, meals, workouts, targets)

  it('averages logged days before today only', () => {
    const result = stats([meal('2026-12-07', 2000, 100), meal('2026-12-08', 3000, 200), meal('2026-12-09', 300, 10)], [])
    expect(result.average).toEqual({ kcal: 2500, protein: 150, kcalTarget: 2200, days: 2 })
    expect(result.days).toHaveLength(7)
    expect(result.days[2]).toMatchObject({ date: '2026-12-09', logged: true })
    expect(result.days[3]).toMatchObject({ logged: false, eaten: { kcal: 0 } })
  })

  it('has no average on a Monday morning', () => {
    expect(stats([meal('2026-12-07', 2000)], [], '2026-12-07').average).toBeNull()
  })

  it('uses the training target on training days', () => {
    const result = stats([meal('2026-12-07', 2000), meal('2026-12-08', 2000)], [workout('2026-12-07', 50)])
    expect(result.days.slice(0, 2).map((d) => [d.trainingDay, d.kcalTarget])).toEqual([[true, 2500], [false, 2200]])
    expect(result.average?.kcalTarget).toBe(2350)
  })

  it('compares a running week with the same days of the week before', () => {
    const workouts = [workout('2026-12-07', 60), workout('2026-12-01', 50), workout('2026-12-05', 100)]
    expect(stats([], workouts)).toMatchObject({ volume: 600, workouts: 1, volumeBefore: 500 })
    expect(stats([], workouts, '2026-12-20')).toMatchObject({ volume: 600, volumeBefore: 1500 })
  })

  it('leaves out a workout still running', () => {
    expect(stats([], [{ ...workout('2026-12-07', 60), finishedAt: null }])).toMatchObject({ volume: 0, workouts: 0 })
  })
})

describe('weekSummary', () => {
  const { targets } = DEFAULT_PROFILE
  const today = '2026-12-09'

  it('puts training, food and weight into words', () => {
    const meals = [meal('2026-12-07', 2400, 150), meal('2026-12-08', 2100, 90)]
    const stats = weekStats('2026-12-07', today, meals, [workout('2026-12-07', 50)], targets)
    expect(weekSummary(stats, today, -0.3, 150, false)).toEqual([
      'Du tränade 1 gång.',
      'Du låg i snitt 100 kcal under målet per dag.',
      'Du nådde proteinmålet 1 av 2 loggade dagar.',
      'Vikttrenden gick ner 0,3 kg.',
    ])
    expect(weekSummary(stats, today, null, 150, true)).toHaveLength(2)
  })

  it('says nothing about an empty week', () => {
    expect(weekSummary(weekStats('2026-12-07', today, [], [], targets), today, null, 150, false)).toEqual([])
  })
})

describe('streaks', () => {
  it('counts logged days up to today, or yesterday while today is empty', () => {
    const meals = [meal('2026-12-05', 1), meal('2026-12-06', 1), meal('2026-12-03', 1)]
    expect(dietStreak(meals, '2026-12-07')).toBe(2)
    expect(dietStreak([...meals, meal('2026-12-07', 1)], '2026-12-07')).toBe(3)
    expect(dietStreak(meals, '2026-12-08')).toBe(0)
    expect(dietStreak([{ date: '2026-12-07', entries: [], trainingDay: true }], '2026-12-07')).toBe(0)
  })

  it('counts weeks with a workout, and the running week never breaks it', () => {
    const workouts = [workout('2026-12-02', 1), workout('2026-11-29', 1), workout('2026-11-10', 1)]
    expect(trainingStreak(workouts, '2026-12-07')).toBe(2)
    expect(trainingStreak([...workouts, workout('2026-12-07', 1)], '2026-12-07')).toBe(3)
    expect(trainingStreak(workouts, '2026-12-14')).toBe(0)
  })
})
