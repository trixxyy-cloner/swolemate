import { useEffect, useId, type ReactNode } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { t } from '../../lib/i18n.ts'
import { ChevronLeftIcon } from '../icons.tsx'

export const primaryButton =
  'flex h-14 items-center justify-center rounded-full bg-accent px-6 text-lg font-extrabold text-on-accent disabled:opacity-50'
export const secondaryButton = 'flex h-13 items-center justify-center rounded-full bg-surface px-5 text-base font-semibold'
/** A round button with only an icon, such as start or add. */
export const roundButton = 'flex size-14 shrink-0 items-center justify-center rounded-full'
/** The small spaced capitals above a group, like MINA PASS. */
export const groupLabel = 'text-[13px] font-bold tracking-[0.06em] text-muted uppercase'
export const linkButton = 'flex min-h-11 items-center text-base font-semibold text-link'

export function ScreenHeader({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <button type="button" onClick={onBack} className={`${linkButton} -ml-1 gap-0.5`}>
        <ChevronLeftIcon className="size-5" />
        {title}
      </button>
      {children}
    </div>
  )
}

/** The − and + under a big number. */
export const stepperButton = 'flex h-12 grow items-center justify-center rounded-full bg-raised text-2xl font-semibold'

type StepperProps = {
  label: string
  value: string
  onDown: () => void
  onUp: () => void
  downLabel: string
  upLabel: string
}

/** The big −/+ control from the workout screen. */
export function Stepper({ label, value, onDown, onUp, downLabel, upLabel }: StepperProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-3xl bg-surface p-2.5">
      <p className="text-sm text-muted">{label}</p>
      <span aria-live="polite" className="flex h-12 items-center text-[32px] font-bold tracking-tight">
        {value}
      </span>
      <div className="flex w-full gap-2">
        <button type="button" onClick={onDown} aria-label={downLabel} className={stepperButton}>
          −
        </button>
        <button type="button" onClick={onUp} aria-label={upLabel} className={stepperButton}>
          +
        </button>
      </div>
    </div>
  )
}

type SmallStepperProps = { label: string; value: number; unit: string; step: number; onChange: (value: number) => void }

/** A compact −/+ for editing a schedule; the caller clamps. */
export function SmallStepper({ label, value, unit, step, onChange }: SmallStepperProps) {
  const button = 'flex size-11 items-center justify-center rounded-full bg-raised text-xl font-semibold'
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={() => onChange(value - step)} aria-label={t('Minska {what}', { what: label })} className={button}>
        −
      </button>
      <span className="min-w-14 text-center font-semibold">
        {value} {unit}
      </span>
      <button type="button" onClick={() => onChange(value + step)} aria-label={t('Öka {what}', { what: label })} className={button}>
        +
      </button>
    </div>
  )
}

/** A panel that slides up from the bottom, over everything; Back, Escape or the backdrop closes it. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId()
  useBack(onClose)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end pt-16">
      <button type="button" aria-label={t('Stäng')} onClick={onClose} className="animate-fade absolute inset-0 bg-black/50 active:scale-100 active:opacity-100" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-sheet relative mx-auto flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-[28px] bg-(--sm-surface) px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] [--color-surface:var(--color-raised)]"
      >
        <span aria-hidden="true" className="mb-2 h-1.25 w-10 self-center rounded-full bg-muted/40" />
        <h2 id={titleId} className="text-2xl font-bold tracking-tight">
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
