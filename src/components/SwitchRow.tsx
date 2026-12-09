import { useId } from 'react'

type SwitchRowProps = { label: string; on: boolean; onChange: (on: boolean) => void }

export function SwitchRow({ label, on, onChange }: SwitchRowProps) {
  const id = useId()
  return (
    <div className="flex min-h-14 items-center justify-between rounded-2xl bg-surface px-4">
      <span id={id}>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        onClick={() => onChange(!on)}
        className={`flex h-8 w-13 rounded-full p-0.75 ${on ? 'justify-end bg-plate-blue' : 'justify-start bg-muted'}`}
      >
        <span className="size-6.5 rounded-full bg-white" />
      </button>
    </div>
  )
}
