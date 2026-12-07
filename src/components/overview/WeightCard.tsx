import { useState } from 'react'
import { formatChange, formatDecimal, latestMeasures, trend, weightChange, type BodyDay } from '../../lib/body.ts'
import { addDays, keyToTime, relativeDay } from '../../lib/dates.ts'
import { t } from '../../lib/i18n.ts'
import { primaryButton } from '../training/ui.tsx'
import { WeightChart } from './WeightChart.tsx'

const RANGES = [
  { days: 28, label: '4 veckor' },
  { days: 91, label: '3 månader' },
  { days: 364, label: '1 år' },
] as const

type WeightCardProps = {
  body: BodyDay[]
  /** The last day shown: today, or the Sunday of an earlier week. */
  until: string
  now: number
  goalKg: number | null
  onLog: () => void
}

export function WeightCard({ body, until, now, goalKg, onLog }: WeightCardProps) {
  const [range, setRange] = useState<number>(RANGES[0].days)
  const points = trend(body).filter((p) => p.date <= until)
  const latest = points.at(-1)
  const change = weightChange(points, until)
  const from = addDays(until, 1 - range)
  const visible = points.filter((p) => p.date >= from)
  const measures = latestMeasures(body.filter((d) => d.date <= until))

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-muted">{t('Kroppsvikt, trend')}</h2>
        {change !== null && <span className="font-semibold">{t('{change} kg på en vecka', { change: formatChange(change) })}</span>}
      </div>

      {latest ? (
        <div className="flex flex-col gap-1">
          <p className="font-display text-title leading-none font-extrabold">{formatDecimal(latest.average)} kg</p>
          <p className="text-sm text-muted">
            {t('Senast vägd {kg} kg, {when}', { kg: formatDecimal(latest.weight), when: relativeDay(keyToTime(latest.date), now) })}
            {goalKg !== null && t('. Mål {kg} kg', { kg: formatDecimal(goalKg) })}
          </p>
        </div>
      ) : (
        <p className="text-muted">{t('Väg dig några gånger i veckan, så jämnar trenden ut dagsformen.')}</p>
      )}

      {points.length > 1 && (
        <>
          {visible.length > 1 ? (
            <WeightChart points={visible} from={from} to={until} />
          ) : (
            <p className="text-sm text-muted">{t('För få vägningar den här perioden för en graf.')}</p>
          )}
          <div role="group" aria-label={t('Period')} className="grid grid-cols-3 gap-1 rounded-xl bg-line p-1">
            {RANGES.map(({ days, label }) => (
              <button
                key={days}
                type="button"
                onClick={() => setRange(days)}
                aria-pressed={range === days}
                className={`h-11 rounded-lg text-sm ${range === days ? 'bg-surface font-semibold' : ''}`}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </>
      )}

      {measures.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {measures.map(({ key, label, value, change: measureChange }) => (
            <div key={key} className="flex justify-between gap-2">
              <dt className="text-muted">{t(label)}</dt>
              <dd>
                <span className="font-semibold">{formatDecimal(value)} cm</span>
                {measureChange !== null && <span className="text-sm text-muted"> {formatChange(measureChange)}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <button type="button" onClick={onLog} className={primaryButton}>
        {t('Logga vikt')}
      </button>
    </section>
  )
}
