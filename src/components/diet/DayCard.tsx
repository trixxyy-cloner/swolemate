import { formatWhole, type Nutrients } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { progressPercent } from '../../lib/meals.ts'
import type { Targets } from '../../lib/profile.ts'

type DayCardProps = { eaten: Nutrients; targets: Targets; trainingDay: boolean; proteinOnly: boolean }

function leftLabel(eaten: number, target: number, unit: string): string {
  const left = Math.round(target) - Math.round(eaten)
  return t(left >= 0 ? '{n} kvar' : '{n} över', { n: `${formatWhole(Math.abs(left))}${unit}` })
}

function Headline({ eaten, target, unit }: { eaten: number; target: number; unit: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-title leading-tight font-bold tracking-tight">{formatWhole(eaten)}</span>
      <span className="text-muted">
        {t('av {target} {unit}', { target: formatWhole(target), unit })}
      </span>
      <span className="ml-auto font-semibold">{leftLabel(eaten, target, unit === 'g' ? ' g' : '')}</span>
    </div>
  )
}

function Bar({ value, target, className }: { value: number; target: number; className: string }) {
  return (
    <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-raised">
      <div className={`h-full rounded-full ${className}`} style={{ width: `${progressPercent(value, target)}%` }} />
    </div>
  )
}

/** The day so far against the targets; with "Räkna bara protein" only protein is shown. */
export function DayCard({ eaten, targets, trainingDay, proteinOnly }: DayCardProps) {
  if (proteinOnly) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5">
        <p className="font-semibold">{t('Protein')}</p>
        <Headline eaten={eaten.protein} target={targets.protein} unit="g" />
        <Bar value={eaten.protein} target={targets.protein} className="bg-accent" />
      </div>
    )
  }

  const kcalTarget = trainingDay ? targets.trainingKcal : targets.restKcal
  const macros = [
    { label: 'Protein', value: eaten.protein, target: targets.protein, color: 'bg-accent' },
    { label: 'Kolhydrater', value: eaten.carbs, target: targets.carbs, color: 'bg-chart-neutral' },
    { label: 'Fett', value: eaten.fat, target: targets.fat, color: 'bg-chart-neutral' },
  ] as const

  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5">
      <Headline eaten={eaten.kcal} target={kcalTarget} unit="kcal" />
      <Bar value={eaten.kcal} target={kcalTarget} className="bg-accent" />
      {macros.map((m) => (
        <div key={m.label} className="flex flex-col gap-1">
          <div className="flex justify-between">
            <span className="font-semibold">{t(m.label)}</span>
            <span>
              {formatWhole(m.value)} / {formatWhole(m.target)} g
            </span>
          </div>
          <Bar value={m.value} target={m.target} className={m.color} />
        </div>
      ))}
    </div>
  )
}
