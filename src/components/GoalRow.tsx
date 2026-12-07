import { useId, useState } from 'react'
import { t } from '../lib/i18n.ts'
import { formatGoal, readGoalInput } from '../lib/profile.ts'

type GoalRowProps = {
  label: string
  unit: string
  value: number | null
  limits: readonly [number, number]
  /** An optional goal can be emptied to remove it. */
  optional?: boolean
  onSave: (value: number | null) => void
}

export function GoalRow({ label, unit, value, limits, optional = false, onSave }: GoalRowProps) {
  const id = useId()
  // null = not editing, so the field follows the saved value (also when it changes on another phone).
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)

  function commit() {
    if (draft === null) return
    const result = readGoalInput(draft, limits, optional)
    if (result.ok && result.value !== value) onSave(result.value)
    setInvalid(!result.ok)
    setDraft(null)
  }

  return (
    <div className="border-b border-line px-4 py-1.5 last:border-b-0">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <label htmlFor={id} className="text-base">
          {label}
        </label>
        <span className="flex items-center gap-1.5">
          <input
            id={id}
            inputMode="decimal"
            enterKeyHint="done"
            value={draft ?? formatGoal(value)}
            placeholder={optional ? t('Inget') : undefined}
            onChange={(event) => {
              setDraft(event.target.value)
              setInvalid(false)
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            className="w-20 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold outline-none focus:ring-2 focus:ring-plate-blue"
          />
          <span className="w-9 text-muted">{unit}</span>
        </span>
      </div>
      {invalid && (
        <p id={`${id}-error`} className="pb-1 text-sm font-semibold text-plate-red">
          {t('Mellan {min} och {max} {unit}', { min: limits[0], max: limits[1], unit })}
        </p>
      )}
    </div>
  )
}
