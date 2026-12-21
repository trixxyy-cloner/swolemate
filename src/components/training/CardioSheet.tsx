import { useId, useState, type FormEvent } from 'react'
import { useCollection } from '../../hooks/useCollection.ts'
import { parseBodyDay } from '../../lib/body.ts'
import { saveBodyDay } from '../../lib/bodyStore.ts'
import {
  ACTIVITIES,
  CARDIO_LIMITS,
  LEVELS,
  LEVEL_LABELS,
  activityOf,
  cardioKcal,
  weightOn,
  type ActivityId,
  type CardioSession,
  type Effort,
} from '../../lib/cardio.ts'
import { deleteCardio, saveCardio } from '../../lib/cardioStore.ts'
import { dateKey } from '../../lib/dates.ts'
import { formatWhole } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { LIMITS, formatGoal, parseGoalInput } from '../../lib/profile.ts'
import { newId } from '../../lib/store.ts'
import { moveToDay } from '../../lib/workoutEdit.ts'
import { ChevronRightIcon } from '../icons.tsx'
import { Sheet, linkButton, primaryButton, secondaryButton } from './ui.tsx'

type CardioSheetProps = {
  uid: string
  /** A saved session to change, or null for a new one. */
  session: CardioSession | null
  now: number
  onClose: () => void
}

/** Pick an activity, then fill in how hard and how long. */
export function CardioSheet({ uid, session, now, onClose }: CardioSheetProps) {
  const [activity, setActivity] = useState<ActivityId | null>(session?.activity ?? null)

  if (activity === null) {
    return (
      <Sheet title={t('Motion')} onClose={onClose}>
        <ul className="flex flex-col rounded-3xl bg-surface py-1">
          {ACTIVITIES.map(({ id, label }) => (
            <li key={id} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => setActivity(id)}
                className="flex min-h-13 w-full items-center justify-between gap-3 px-5 text-left font-semibold"
              >
                {t(label)}
                <ChevronRightIcon className="size-5 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    )
  }

  return (
    <Sheet title={t(activityOf(activity).label)} onClose={onClose}>
      <CardioForm uid={uid} activity={activity} session={session} now={now} onClose={onClose} />
      {!session && (
        <button type="button" onClick={() => setActivity(null)} className={`${linkButton} justify-center`}>
          {t('Byt aktivitet')}
        </button>
      )}
    </Sheet>
  )
}

type FieldProps = { label: string; unit: string; value: string; invalid: boolean; onChange: (text: string) => void }

function Field({ label, unit, value, invalid, onChange }: FieldProps) {
  const id = useId()
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-line px-4">
      <label htmlFor={id}>{label}</label>
      <span className="flex items-center gap-1.5">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={invalid}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => onChange(event.target.value)}
          className={`h-11 w-22 rounded-lg bg-bg px-2 text-right text-lg font-semibold outline-none focus:ring-2 focus:ring-accent ${invalid ? 'ring-2 ring-plate-red' : ''}`}
        />
        <span className="w-10 text-muted">{unit}</span>
      </span>
    </div>
  )
}

function CardioForm({ uid, activity, session, now, onClose }: CardioSheetProps & { activity: ActivityId }) {
  const id = useId()
  const body = useCollection(uid, 'bodyMetrics', parseBodyDay)
  const { presets } = activityOf(activity)
  const start = session?.effort ?? presets.medium
  const today = dateKey(now)

  const [day, setDay] = useState(dateKey(session?.at ?? now))
  const [minutes, setMinutes] = useState(formatGoal(session?.minutes ?? 30))
  const [kmh, setKmh] = useState(start.kind === 'speed' ? formatGoal(start.kmh) : '')
  const [incline, setIncline] = useState(start.kind === 'speed' ? formatGoal(start.incline) : '')
  const [watts, setWatts] = useState(start.kind === 'watts' ? formatGoal(start.watts) : '')
  const [level, setLevel] = useState(start.kind === 'level' ? start.level : null)
  const [weight, setWeight] = useState('')
  const [showErrors, setShowErrors] = useState(false)

  const knownWeight = session?.weightKg ?? weightOn(body.items, day)
  const read = {
    minutes: parseGoalInput(minutes, CARDIO_LIMITS.minutes),
    kmh: parseGoalInput(kmh, CARDIO_LIMITS.kmh),
    incline: parseGoalInput(incline, CARDIO_LIMITS.incline),
    watts: parseGoalInput(watts, CARDIO_LIMITS.watts),
    weightKg: knownWeight ?? parseGoalInput(weight, LIMITS.weight),
  }
  const effort = readEffort()
  const values =
    effort && read.minutes !== null && read.weightKg !== null
      ? { activity, effort, minutes: read.minutes, weightKg: read.weightKg }
      : null

  function readEffort(): Effort | null {
    switch (start.kind) {
      case 'speed':
        return read.kmh !== null && read.incline !== null ? { kind: 'speed', kmh: read.kmh, incline: read.incline } : null
      case 'watts':
        return read.watts !== null ? { kind: 'watts', watts: read.watts } : null
      case 'level':
        return level && { kind: 'level', level }
    }
  }

  function fillIn(preset: Effort) {
    if (preset.kind === 'speed') {
      setKmh(formatGoal(preset.kmh))
      setIncline(formatGoal(preset.incline))
    } else if (preset.kind === 'watts') setWatts(formatGoal(preset.watts))
    else setLevel(preset.level)
  }

  function isChosen(preset: Effort): boolean {
    if (preset.kind === 'speed') return read.kmh === preset.kmh && read.incline === preset.incline
    if (preset.kind === 'watts') return read.watts === preset.watts
    return level === preset.level
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!values) {
      setShowErrors(true)
      return
    }
    // Kept as today's weight too, so it is only asked for once.
    if (knownWeight === null) {
      const saved = body.items.find((d) => d.date === today)
      saveBodyDay(uid, { date: today, weight: values.weightKg, measures: saved?.measures ?? {} })
    }
    saveCardio(uid, { id: session?.id ?? newId(uid, 'cardio'), at: moveToDay(session?.at ?? now, day), ...values })
    onClose()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div role="group" aria-label={t('Nivå')} className="grid grid-cols-3 gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => fillIn(presets[l])}
            aria-pressed={isChosen(presets[l])}
            className={`flex h-12 items-center justify-center rounded-full font-semibold ${isChosen(presets[l]) ? 'bg-ink text-bg' : 'bg-surface'}`}
          >
            {t(LEVEL_LABELS[l])}
          </button>
        ))}
      </div>

      <div className="flex flex-col rounded-2xl bg-surface">
        <Field label={t('Tid')} unit="min" value={minutes} invalid={showErrors && read.minutes === null} onChange={setMinutes} />
        {start.kind === 'speed' && (
          <>
            <Field label={t('Fart')} unit="km/h" value={kmh} invalid={showErrors && read.kmh === null} onChange={setKmh} />
            <Field label={t('Lutning')} unit="%" value={incline} invalid={showErrors && read.incline === null} onChange={setIncline} />
          </>
        )}
        {start.kind === 'watts' && (
          <Field label={t('Effekt')} unit="watt" value={watts} invalid={showErrors && read.watts === null} onChange={setWatts} />
        )}
        {knownWeight === null && !body.loading && (
          <Field label={t('Din vikt')} unit="kg" value={weight} invalid={showErrors && read.weightKg === null} onChange={setWeight} />
        )}
        <div className="flex min-h-14 items-center justify-between gap-3 px-4">
          <label htmlFor={`${id}-day`}>{t('Dag')}</label>
          <input
            id={`${id}-day`}
            type="date"
            value={day}
            max={today}
            // Clearing the field, or typing a day to come, keeps the day chosen before.
            onChange={(event) => {
              const next = event.target.value
              if (next !== '' && next <= today) setDay(next)
            }}
            className="h-11 rounded-lg bg-bg px-2 font-semibold outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>
      {start.kind === 'watts' && <p className="text-sm text-muted">{t('Visar cykeln inga watt? Välj Lätt, Medel eller Svår.')}</p>}

      <div className="flex flex-col items-center py-1">
        <p aria-live="polite" className="text-[32px] leading-tight font-bold tracking-tight">
          {values ? `≈ ${formatWhole(cardioKcal(values))} kcal` : '–'}
        </p>
        <p className="text-center text-sm text-muted">
          {read.weightKg === null
            ? t('Skriv din vikt, så går det att räkna ut.')
            : t('Räknat på {kg} kg. Matmålet ändras inte.', { kg: formatGoal(read.weightKg) })}
        </p>
      </div>

      {showErrors && !values && (
        <p role="alert" className="font-semibold text-plate-red">
          {t('Kontrollera de markerade fälten.')}
        </p>
      )}
      <button type="submit" className={primaryButton}>
        {t('Spara')}
      </button>
      {session && (
        <button
          type="button"
          onClick={() => {
            deleteCardio(uid, session.id)
            onClose()
          }}
          className={`${secondaryButton} text-plate-red`}
        >
          {t('Ta bort')}
        </button>
      )}
    </form>
  )
}
