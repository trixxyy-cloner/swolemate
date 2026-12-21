import { formatDecimal } from './body.ts'
import { cardioTotals, formatCardio, type CardioSession } from './cardio.ts'
import { addDays, dateKey, keyToTime, weekStart } from './dates.ts'
import { formatWhole, sum, type Nutrients } from './foods.ts'
import { t } from './i18n.ts'
import { entryNutrients, isTrainingDay, type MealDay } from './meals.ts'
import type { Targets } from './profile.ts'
import { workoutVolume, type Workout } from './workout.ts'

export function mondayOf(date: string): string {
  return dateKey(weekStart(keyToTime(date)))
}

/** The ISO week number, the one in Swedish calendars: week 1 is the week with 4 January. */
export function weekNumber(date: string): number {
  const monday = mondayOf(date)
  // The Thursday decides which year the week belongs to.
  const year = addDays(monday, 3).slice(0, 4)
  const firstMonday = mondayOf(`${year}-01-04`)
  return 1 + Math.round((keyToTime(monday) - keyToTime(firstMonday)) / (7 * 24 * 60 * 60 * 1000))
}

export type WeekDay = { date: string; eaten: Nutrients; logged: boolean; trainingDay: boolean; kcalTarget: number }

export type WeekStats = {
  monday: string
  /** Monday to Sunday. */
  days: WeekDay[]
  /** Over logged days before today; null when there are none. */
  average: { kcal: number; protein: number; kcalTarget: number; days: number } | null
  /** Workouts and cardio sessions. */
  workouts: number
  cardio: { minutes: number; kcal: number }
  /** Total kg lifted. */
  volume: number
  /** The week before; for a running week only up to the same weekday, so the comparison is fair. */
  volumeBefore: number
}

export function weekStats(
  monday: string,
  today: string,
  meals: MealDay[],
  allWorkouts: Workout[],
  targets: Targets,
  allCardio: CardioSession[] = [],
): WeekStats {
  const finished = allWorkouts.filter((w) => w.finishedAt !== null)
  const days = Array.from({ length: 7 }, (_, i): WeekDay => {
    const date = addDays(monday, i)
    const day = meals.find((m) => m.date === date)
    const trainingDay = isTrainingDay(date, day, allWorkouts)
    return {
      date,
      eaten: sum((day?.entries ?? []).map(entryNutrients)),
      logged: (day?.entries.length ?? 0) > 0,
      trainingDay,
      kcalTarget: trainingDay ? targets.trainingKcal : targets.restKcal,
    }
  })

  const complete = days.filter((d) => d.logged && d.date < today)
  const mean = (pick: (d: WeekDay) => number) => complete.reduce((total, d) => total + pick(d), 0) / complete.length

  const between = (from: string, to: string) =>
    finished.filter((w) => {
      const date = dateKey(w.startedAt)
      return date >= from && date <= to
    })
  const lifted = (list: Workout[]) => list.reduce((total, w) => total + workoutVolume(w), 0)
  const thisWeek = between(monday, addDays(monday, 6))
  const cardio = allCardio.filter((s) => mondayOf(dateKey(s.at)) === monday)
  const sameDayBefore = addDays(today, -7)
  const sundayBefore = addDays(monday, -1)

  return {
    monday,
    days,
    average:
      complete.length === 0
        ? null
        : {
            kcal: mean((d) => d.eaten.kcal),
            protein: mean((d) => d.eaten.protein),
            kcalTarget: mean((d) => d.kcalTarget),
            days: complete.length,
          },
    workouts: thisWeek.length + cardio.length,
    cardio: cardioTotals(cardio),
    volume: lifted(thisWeek),
    volumeBefore: lifted(between(addDays(monday, -7), sameDayBefore < sundayBefore ? sameDayBefore : sundayBefore)),
  }
}

/** The week in a few sentences; only what there is data for. */
export function weekSummary(
  stats: WeekStats,
  today: string,
  weightChange: number | null,
  proteinTarget: number,
  proteinOnly: boolean,
): string[] {
  const lines: string[] = []
  if (stats.workouts > 0) lines.push(stats.workouts === 1 ? t('Du tränade 1 gång.') : t('Du tränade {n} gånger.', { n: stats.workouts }))
  if (stats.cardio.minutes > 0) lines.push(t('Motion: {what}.', { what: formatCardio(stats.cardio) }))
  if (stats.average) {
    const { kcal, kcalTarget, days } = stats.average
    if (!proteinOnly) {
      const diff = Math.round(kcal - kcalTarget)
      lines.push(
        diff === 0
          ? t('Du låg precis på kalorimålet i snitt.')
          : t(diff > 0 ? 'Du låg i snitt {n} kcal över målet per dag.' : 'Du låg i snitt {n} kcal under målet per dag.', {
              n: formatWhole(Math.abs(diff)),
            }),
      )
    }
    const reached = stats.days.filter((d) => d.logged && d.date < today && Math.round(d.eaten.protein) >= proteinTarget).length
    lines.push(
      days === 1
        ? t('Du nådde proteinmålet {n} av 1 loggade dag.', { n: reached })
        : t('Du nådde proteinmålet {n} av {total} loggade dagar.', { n: reached, total: days }),
    )
  }
  if (weightChange !== null) {
    lines.push(
      weightChange === 0
        ? t('Vikttrenden stod still.')
        : t(weightChange > 0 ? 'Vikttrenden gick upp {kg} kg.' : 'Vikttrenden gick ner {kg} kg.', {
            kg: formatDecimal(Math.abs(weightChange)),
          }),
    )
  }
  return lines
}

/** Steps back from `start` for as long as it was done; the period still running may be empty. */
function streak(done: Set<string>, start: string, step: number): number {
  let date = done.has(start) ? start : addDays(start, -step)
  let count = 0
  while (done.has(date)) {
    count++
    date = addDays(date, -step)
  }
  return count
}

/** Days in a row with food logged. */
export function dietStreak(meals: MealDay[], today: string): number {
  return streak(new Set(meals.filter((m) => m.entries.length > 0).map((m) => m.date)), today, 1)
}

/** Weeks in a row with at least one finished workout or cardio session. */
export function trainingStreak(workouts: Workout[], today: string, cardio: CardioSession[] = []): number {
  const times = [...workouts.filter((w) => w.finishedAt !== null).map((w) => w.startedAt), ...cardio.map((s) => s.at)]
  const weeks = times.map((time) => mondayOf(dateKey(time)))
  return streak(new Set(weeks), mondayOf(today), 7)
}
