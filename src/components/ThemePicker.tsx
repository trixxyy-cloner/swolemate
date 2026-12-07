import { t, type TextKey } from '../lib/i18n.ts'
import type { ThemeChoice } from '../lib/theme.ts'

const options: { id: ThemeChoice; label: TextKey }[] = [
  { id: 'light', label: 'Ljust' },
  { id: 'dark', label: 'Mörkt' },
  { id: 'system', label: 'Som telefonen' },
]

type ThemePickerProps = { value: ThemeChoice; onChange: (value: ThemeChoice) => void }

export function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <div role="group" aria-label={t('Tema')} className="grid grid-cols-3 gap-1 rounded-xl bg-line p-1">
      {options.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`h-11 rounded-lg text-base ${selected ? 'bg-surface font-semibold' : ''}`}
          >
            {t(option.label)}
          </button>
        )
      })}
    </div>
  )
}
