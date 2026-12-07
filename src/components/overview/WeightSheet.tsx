import { useId, useState, type FormEvent } from 'react'
import { MEASURES, MEASURE_LIMITS, trend, type BodyDay, type Measure } from '../../lib/body.ts'
import { deleteBodyDay, saveBodyDay } from '../../lib/bodyStore.ts'
import { t } from '../../lib/i18n.ts'
import { LIMITS, formatGoal, readGoalInput } from '../../lib/profile.ts'
import { clamp } from '../../lib/templates.ts'
import { Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'

type WeightSheetProps = { uid: string; body: BodyDay[]; today: string; onClose: () => void }

/** One day's weight and measurements; another day can be chosen to fill in or correct. */
export function WeightSheet({ uid, body, today, onClose }: WeightSheetProps) {
  const id = useId()
  const [date, setDate] = useState(today)

  return (
    <Sheet title={t('Logga vikt')} onClose={onClose}>
      <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
        <label htmlFor={`${id}-date`}>{t('Dag')}</label>
        <input
          id={`${id}-date`}
          type="date"
          value={date}
          max={today}
          // Clearing the field, or typing a day to come, keeps the day chosen before.
          onChange={(event) => {
            const next = event.target.value
            if (next !== '' && next <= today) setDate(next)
          }}
          className="h-11 rounded-lg bg-bg px-2 font-semibold outline-none focus:ring-2 focus:ring-plate-blue"
        />
      </div>
      {/* Keyed by day, so choosing another day shows that day's values. */}
      <DayForm key={date} uid={uid} date={date} body={body} onClose={onClose} />
    </Sheet>
  )
}

function DayForm({ uid, date, body, onClose }: { uid: string; date: string; body: BodyDay[]; onClose: () => void }) {
  const id = useId()
  const saved = body.find((d) => d.date === date)
  // Where − and + start from on a day without a weight.
  const previous = trend(body).findLast((p) => p.date <= date)?.weight ?? null
  const [weight, setWeight] = useState(formatGoal(saved?.weight ?? null))
  const [measures, setMeasures] = useState<Record<Measure, string>>({
    waist: formatGoal(saved?.measures.waist ?? null),
    chest: formatGoal(saved?.measures.chest ?? null),
    arm: formatGoal(saved?.measures.arm ?? null),
    thigh: formatGoal(saved?.measures.thigh ?? null),
  })
  const [error, setError] = useState<string | null>(null)

  function step(direction: 1 | -1) {
    const typed = readGoalInput(weight, LIMITS.weight, true)
    const current = typed.ok ? typed.value : null
    // The first tap on an empty field only fills in the last weight.
    const next = current === null ? (previous ?? 75) : current + direction * 0.1
    setWeight(formatGoal(clamp(Math.round(next * 10) / 10, LIMITS.weight)))
    setError(null)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const kg = readGoalInput(weight, LIMITS.weight, true)
    if (!kg.ok) {
      setError(t('Vikten ska vara mellan {min} och {max} kg.', { min: LIMITS.weight[0], max: LIMITS.weight[1] }))
      return
    }
    const values: BodyDay['measures'] = {}
    for (const { key, label } of MEASURES) {
      const cm = readGoalInput(measures[key], MEASURE_LIMITS, true)
      if (!cm.ok) {
        setError(t('{label} ska vara mellan {min} och {max} cm.', { label: t(label), min: MEASURE_LIMITS[0], max: MEASURE_LIMITS[1] }))
        return
      }
      if (cm.value !== null) values[key] = cm.value
    }
    if (kg.value === null && Object.keys(values).length === 0) {
      setError(t('Skriv en vikt eller ett mått.'))
      return
    }
    saveBodyDay(uid, { date, weight: kg.value, measures: values })
    onClose()
  }

  const stepButton = 'flex size-14 shrink-0 items-center justify-center rounded-xl bg-line text-2xl font-semibold'

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 rounded-2xl bg-surface p-3">
        <label htmlFor={`${id}-weight`} className="text-center text-sm text-muted">
          {t('Vikt i kg')}
        </label>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => step(-1)} aria-label={t('Minska vikten')} className={stepButton}>
            −
          </button>
          <input
            id={`${id}-weight`}
            inputMode="decimal"
            enterKeyHint="done"
            autoComplete="off"
            value={weight}
            placeholder={formatGoal(previous)}
            onChange={(event) => {
              setWeight(event.target.value)
              setError(null)
            }}
            className="h-14 w-full min-w-0 rounded-xl bg-bg text-center font-display text-4xl font-extrabold outline-none focus:ring-2 focus:ring-plate-blue"
          />
          <button type="button" onClick={() => step(1)} aria-label={t('Öka vikten')} className={stepButton}>
            +
          </button>
        </div>
      </div>

      <details open={saved !== undefined && Object.keys(saved.measures).length > 0} className="rounded-2xl bg-surface px-4">
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-link">{t('Mått i cm (valfritt)')}</summary>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 pb-4">
          {MEASURES.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-${key}`}>{t(label)}</label>
              <input
                id={`${id}-${key}`}
                inputMode="decimal"
                autoComplete="off"
                value={measures[key]}
                onChange={(event) => {
                  const { value } = event.target
                  setMeasures((current) => ({ ...current, [key]: value }))
                  setError(null)
                }}
                className="h-11 w-20 rounded-lg bg-bg px-2 text-right font-semibold outline-none focus:ring-2 focus:ring-plate-blue"
              />
            </div>
          ))}
        </div>
      </details>

      {error && (
        <p role="alert" className="font-semibold text-plate-red">
          {error}
        </p>
      )}
      <button type="submit" className={primaryButton}>
        {t('Spara')}
      </button>
      {saved && (
        <button
          type="button"
          onClick={() => {
            deleteBodyDay(uid, date)
            onClose()
          }}
          className={`${secondaryButton} text-plate-red`}
        >
          {t('Ta bort dagen')}
        </button>
      )}
    </form>
  )
}
