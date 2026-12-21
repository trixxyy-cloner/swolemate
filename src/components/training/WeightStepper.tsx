import { useId, useState } from 'react'
import { t } from '../../lib/i18n.ts'
import { parseGoalInput } from '../../lib/profile.ts'
import { clamp } from '../../lib/templates.ts'
import { WEIGHT_STEPS, roundKg, type WeightStep } from '../../lib/weightStep.ts'
import { formatKg } from '../../lib/workout.ts'
import { WEIGHT_LIMITS } from '../../lib/workoutEdit.ts'
import { stepperButton } from './ui.tsx'

type WeightStepperProps = { label: string; value: number; step: number; onChange: (kg: number) => void }

/** Like Stepper, but the number can also be tapped and typed, for weights no step lands on. */
export function WeightStepper({ label, value, step, onChange }: WeightStepperProps) {
  const id = useId()
  // What is being typed; null shows the value. Half-written text never reaches the set.
  const [text, setText] = useState<string | null>(null)

  function move(direction: 1 | -1) {
    setText(null)
    onChange(roundKg(clamp(value + direction * step, WEIGHT_LIMITS)))
  }

  return (
    <div className="flex flex-col items-center gap-1 rounded-3xl bg-surface p-2.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        enterKeyHint="done"
        autoComplete="off"
        value={text ?? formatKg(value)}
        // Typing replaces the weight, without having to erase it.
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          setText(event.target.value)
          const kg = parseGoalInput(event.target.value, WEIGHT_LIMITS)
          if (kg !== null) onChange(roundKg(kg))
        }}
        onBlur={() => setText(null)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        className="h-12 w-full min-w-0 rounded-xl bg-transparent text-center text-[32px] font-bold tracking-tight underline decoration-muted/50 decoration-dotted decoration-2 underline-offset-6 outline-none focus:bg-bg focus:no-underline focus:ring-2 focus:ring-accent"
      />
      <div className="flex w-full gap-2">
        <button type="button" onClick={() => move(-1)} aria-label={t('Minska vikt {kg} kg', { kg: formatKg(step) })} className={stepperButton}>
          −
        </button>
        <button type="button" onClick={() => move(1)} aria-label={t('Öka vikt {kg} kg', { kg: formatKg(step) })} className={stepperButton}>
          +
        </button>
      </div>
    </div>
  )
}

/** How much − and + change the weight in this exercise. */
export function StepPicker({ value, onChange }: { value: WeightStep; onChange: (step: WeightStep) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-muted">{t('Steg, kg')}</span>
      <div className="flex gap-1.5">
        {WEIGHT_STEPS.map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => onChange(step)}
            aria-pressed={step === value}
            aria-label={t('Steg {kg} kg', { kg: formatKg(step) })}
            className={`flex h-11 min-w-13 items-center justify-center rounded-full px-3 font-semibold ${step === value ? 'bg-ink text-bg' : 'bg-surface'}`}
          >
            {formatKg(step)}
          </button>
        ))}
      </div>
    </div>
  )
}
