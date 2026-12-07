import { useState } from 'react'
import { keyToTime, todayLabel } from '../../lib/dates.ts'
import { formatWhole } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import type { WeekStats } from '../../lib/week.ts'

const WEEKDAYS = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'] as const

type WeekBarsProps = { stats: WeekStats; today: string; proteinOnly: boolean; proteinTarget: number }

/** Calories (or protein) per day. Each day has its own target line, as training and rest days differ. */
export function WeekBars({ stats, today, proteinOnly, proteinTarget }: WeekBarsProps) {
  const [activeDate, setActiveDate] = useState<string | null>(null)
  const unit = proteinOnly ? 'g' : 'kcal'
  const days = stats.days.map((d) => ({
    ...d,
    value: proteinOnly ? d.eaten.protein : d.eaten.kcal,
    target: proteinOnly ? proteinTarget : d.kcalTarget,
  }))
  const top = Math.max(1, ...days.flatMap((d) => [d.value, d.target])) * 1.05
  const percent = (n: number) => `${(n / top) * 100}%`
  const active = days.find((d) => d.date === activeDate)
  const describe = (d: (typeof days)[number]) =>
    `${todayLabel(keyToTime(d.date))}: ${d.logged ? t('{value} av {target} {unit}', { value: formatWhole(d.value), target: formatWhole(d.target), unit }) : t('inget loggat')}`
  const { average } = stats

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-muted">{proteinOnly ? t('Protein per dag') : t('Kalorier per dag')}</h2>
        {average && (
          <span>
            {t('Snitt {n} {unit}', { n: formatWhole(proteinOnly ? average.protein : average.kcal), unit })}
          </span>
        )}
      </div>

      <p aria-live="polite" className="text-sm text-muted">
        {active ? describe(active) : t('Tryck på en dag för att se den')}
      </p>

      <div className="grid grid-cols-7">
        {days.map((d, i) => (
          <button
            key={d.date}
            type="button"
            onClick={() => setActiveDate(d.date === activeDate ? null : d.date)}
            aria-label={describe(d)}
            aria-pressed={d.date === activeDate}
            className={`flex flex-col gap-1.5 rounded-lg px-1 pt-1 pb-1.5 ${d.date === activeDate ? 'bg-bg' : ''}`}
          >
            <span className="relative flex h-28 w-full items-end justify-center border-b border-line">
              <span
                className={`w-6 rounded-t ${!proteinOnly && !d.trainingDay ? 'bg-chart-neutral' : 'bg-chart'} ${d.date === today ? 'opacity-60' : ''}`}
                style={{ height: percent(d.value) }}
              />
              <span className="absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: percent(d.target) }} />
            </span>
            <span className={`text-center text-nav ${d.date === today ? 'font-semibold' : 'text-muted'}`}>
              {d.date === today ? t('Idag') : t(WEEKDAYS[i]!)}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-nav text-muted">
        {!proteinOnly && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-chart" />
              {t('Träningsdag')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-chart-neutral" />
              {t('Vilodag')}
            </span>
          </>
        )}
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 border-t-2 border-dashed border-ink" />
          {t('Mål')}
        </span>
      </div>
    </section>
  )
}
