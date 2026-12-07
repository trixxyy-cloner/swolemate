import { LANGUAGES, t, type Language } from '../lib/i18n.ts'

type LanguagePickerProps = { value: Language; onChange: (value: Language) => void }

/** Each language is written in itself, so it can be found by someone who does not read the current one. */
export function LanguagePicker({ value, onChange }: LanguagePickerProps) {
  return (
    <div role="group" aria-label={t('Språk')} className="grid grid-cols-2 gap-1 rounded-xl bg-line p-1">
      {LANGUAGES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className={`h-11 rounded-lg text-base ${id === value ? 'bg-surface font-semibold' : ''}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
