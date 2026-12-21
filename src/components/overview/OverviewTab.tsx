import { useMemo, useState } from 'react'
import { useCollection } from '../../hooks/useCollection.ts'
import { useNow } from '../../hooks/useNow.ts'
import { parseBodyDay, trend, trendAt, weightChange } from '../../lib/body.ts'
import { parseCardio } from '../../lib/cardio.ts'
import { addDays, dateKey, keyToTime, shortDate } from '../../lib/dates.ts'
import { formatWhole } from '../../lib/foods.ts'
import { decimal, t } from '../../lib/i18n.ts'
import { parseMealDay } from '../../lib/meals.ts'
import type { Profile } from '../../lib/profile.ts'
import { dietStreak, mondayOf, trainingStreak, weekNumber, weekStats, weekSummary } from '../../lib/week.ts'
import { parseWorkout } from '../../lib/workout.ts'
import { Loader } from '../Loader.tsx'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons.tsx'
import { WeekBars } from './WeekBars.tsx'
import { WeightCard } from './WeightCard.tsx'
import { WeightSheet } from './WeightSheet.tsx'
import { ScreenHeader } from '../training/ui.tsx'

const WEEKS_IN_TABLE = 8

function volumeComparison(volume: number, before: number, running: boolean): string {
  const when = t(running ? 'samma tid förra veckan' : 'veckan innan')
  if (before === 0) return volume === 0 ? t('Inga lyft än') : t('Inget lyft {when}', { when })
  const diff = Math.round(volume - before)
  if (diff === 0) return t('Lika mycket som {when}', { when })
  return t(diff > 0 ? '{kg} kg mer än {when}' : '{kg} kg mindre än {when}', { kg: formatWhole(Math.abs(diff)), when })
}

function Tile({ label, value, note, dark = false }: { label: string; value: string; note: string; dark?: boolean }) {
  const muted = dark ? 'text-chalk-muted' : 'text-muted'
  return (
    <div className={`flex flex-col gap-0.5 rounded-2xl p-3.5 ${dark ? 'bg-hero text-chalk' : 'bg-surface'}`}>
      <p className={`text-sm ${muted}`}>{label}</p>
      <p className="font-display text-3xl font-extrabold">{value}</p>
      <p className={`text-sm ${muted}`}>{note}</p>
    </div>
  )
}

export function OverviewTab({ uid, profile, onBack }: { uid: string; profile: Profile; onBack: () => void }) {
  const body = useCollection(uid, 'bodyMetrics', parseBodyDay)
  const meals = useCollection(uid, 'meals', parseMealDay)
  const workouts = useCollection(uid, 'workouts', parseWorkout)
  const cardio = useCollection(uid, 'cardio', parseCardio)
  const now = useNow(60_000)
  const today = dateKey(now)
  const thisMonday = mondayOf(today)
  // Null follows the running week, also into the next one.
  const [chosenMonday, setChosenMonday] = useState<string | null>(null)
  const [logging, setLogging] = useState(false)

  const { proteinOnly, targets } = profile
  const monday = chosenMonday ?? thisMonday
  const running = monday === thisMonday
  const until = running ? today : addDays(monday, 6)

  const points = useMemo(() => trend(body.items), [body.items])
  const weeks = useMemo(
    () =>
      Array.from({ length: WEEKS_IN_TABLE }, (_, i) =>
        weekStats(addDays(monday, -7 * i), today, meals.items, workouts.items, targets, cardio.items),
      ),
    [monday, today, meals.items, workouts.items, targets, cardio.items],
  )

  if (body.loading || meals.loading || workouts.loading || cardio.loading) return <Loader />

  const stats = weeks[0]!
  const openWeek = (next: string) => setChosenMonday(next === thisMonday ? null : next)
  const summary = weekSummary(stats, today, weightChange(points, until), targets.protein, proteinOnly)
  const dietDays = dietStreak(meals.items, today)
  const trainingWeeks = trainingStreak(workouts.items, today, cardio.items)
  const streaks = [
    dietDays > 1 && t('Du har loggat kost {n} dagar i rad.', { n: dietDays }),
    trainingWeeks > 1 && t('Du har tränat {n} veckor i rad.', { n: trainingWeeks }),
  ].filter((line) => line !== false)
  // Weeks from before the app was used say nothing.
  const tableWeeks = weeks.filter((w) => w.workouts > 0 || w.average || trendAt(points, addDays(w.monday, 6)))

  const weekButton = 'flex size-11 items-center justify-center rounded-xl bg-surface disabled:opacity-30'
  const cell = 'px-2 py-3 text-right'

  return (
    <div className="flex flex-col gap-3.5">
      <ScreenHeader title={t('Jag')} onBack={onBack} />
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-0.5">
          <p aria-live="polite" className="text-muted">
            {t('Vecka {n}, {from} till {to}', {
              n: weekNumber(monday),
              from: shortDate(keyToTime(monday)),
              to: shortDate(keyToTime(addDays(monday, 6))),
            })}
          </p>
          <h1 className="text-title leading-tight font-bold tracking-tight">{t('Vikt och veckan')}</h1>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => openWeek(addDays(monday, -7))} aria-label={t('Förra veckan')} className={weekButton}>
            <ChevronLeftIcon className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => openWeek(addDays(monday, 7))}
            disabled={running}
            aria-label={t('Nästa vecka')}
            className={weekButton}
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </div>

      <WeightCard body={body.items} until={until} now={now} goalKg={profile.goalWeightKg} onLog={() => setLogging(true)} />

      <WeekBars key={monday} stats={stats} today={today} proteinOnly={proteinOnly} proteinTarget={targets.protein} />

      <div className="grid grid-cols-2 gap-2.5">
        <Tile
          dark
          label={t('Lyft totalt')}
          value={`${formatWhole(stats.volume)} kg`}
          note={volumeComparison(stats.volume, stats.volumeBefore, running)}
        />
        {proteinOnly ? (
          <Tile label={t('Träning')} value={t(stats.workouts === 1 ? '1 pass' : '{n} pass', { n: stats.workouts })} note={running ? t('Hittills i veckan') : t('Hela veckan')} />
        ) : (
          <Tile
            label={t('Protein i snitt')}
            value={stats.average ? `${formatWhole(stats.average.protein)} g` : '–'}
            note={t('Mål {n} g per dag', { n: formatWhole(targets.protein) })}
          />
        )}
      </div>

      {running && streaks.length > 0 && (
        <div className="flex flex-col gap-1 rounded-2xl bg-tint px-4 py-3 font-medium">
          {streaks.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}

      {summary.length > 0 && (
        <section className="flex flex-col gap-2 rounded-2xl bg-surface p-4">
          <h2 className="text-xl font-bold">{running ? t('Veckan hittills') : t('Veckan i korthet')}</h2>
          <ul className="flex flex-col gap-1">
            {summary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      {tableWeeks.length > 1 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">{t('Vecka för vecka')}</h2>
          <table className="w-full rounded-2xl bg-surface">
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pl-4 text-left font-semibold">
                  {t('Vecka')}
                </th>
                <th scope="col" className={`${cell} font-semibold`}>
                  {t('Vikt')}
                </th>
                <th scope="col" className={`${cell} font-semibold`}>
                  {proteinOnly ? t('Protein') : 'Kcal'}
                </th>
                <th scope="col" className={`${cell} pr-4 font-semibold`}>
                  {t('Lyft, kg')}
                </th>
              </tr>
            </thead>
            <tbody>
              {tableWeeks.map((week) => {
                const weight = trendAt(points, addDays(week.monday, 6))
                return (
                  <tr key={week.monday} className="border-t border-line">
                    <th scope="row" className="pl-2 text-left font-normal">
                      <button
                        type="button"
                        onClick={() => {
                          openWeek(week.monday)
                          window.scrollTo({ top: 0 })
                        }}
                        aria-label={t('Visa vecka {n}', { n: weekNumber(week.monday) })}
                        className="flex min-h-11 min-w-11 items-center px-2 font-semibold text-link"
                      >
                        {weekNumber(week.monday)}
                      </button>
                    </th>
                    <td className={cell}>{weight ? decimal(weight.average.toFixed(1)) : '–'}</td>
                    <td className={cell}>
                      {week.average ? formatWhole(proteinOnly ? week.average.protein : week.average.kcal) : '–'}
                    </td>
                    <td className={`${cell} pr-4`}>{week.volume > 0 ? formatWhole(week.volume) : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      )}

      {logging && <WeightSheet uid={uid} body={body.items} today={today} onClose={() => setLogging(false)} />}
    </div>
  )
}
