import { useEffect, useId, type ReactNode } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { t } from '../../lib/i18n.ts'
import { ChevronLeftIcon } from '../icons.tsx'

export const primaryButton =
  'flex h-14 items-center justify-center rounded-2xl bg-plate-blue px-5 font-display text-2xl font-bold text-white disabled:opacity-50'
export const secondaryButton = 'flex h-12 items-center justify-center rounded-2xl bg-surface px-5 text-base font-semibold'
export const linkButton = 'flex min-h-11 items-center text-base font-semibold text-link'

const PLATE_RINGS = ['bg-plate-red', 'bg-plate-blue', 'bg-plate-yellow', 'bg-plate-green'] as const

/** A small bumper plate, giving each schedule a color of its own. */
export function PlateRing({ index }: { index: number }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-7.5 shrink-0 items-center justify-center rounded-full ${PLATE_RINGS[index % PLATE_RINGS.length]}`}
    >
      <span className="size-2 rounded-full bg-surface" />
    </span>
  )
}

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
  const button = 'flex size-12 items-center justify-center rounded-xl bg-line text-2xl font-semibold'
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-surface p-2.5">
      <p className="text-sm text-muted">{label}</p>
      <div className="flex w-full items-center justify-between">
        <button type="button" onClick={onDown} aria-label={downLabel} className={button}>
          −
        </button>
        <span aria-live="polite" className="font-display text-4xl leading-none font-extrabold">
          {value}
        </span>
        <button type="button" onClick={onUp} aria-label={upLabel} className={button}>
          +
        </button>
      </div>
    </div>
  )
}

type SmallStepperProps = { label: string; value: number; unit: string; step: number; onChange: (value: number) => void }

/** A compact −/+ for editing a schedule; the caller clamps. */
export function SmallStepper({ label, value, unit, step, onChange }: SmallStepperProps) {
  const button = 'flex size-11 items-center justify-center rounded-lg bg-bg text-xl font-semibold'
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
        className="animate-sheet relative mx-auto flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-3xl bg-bg px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
      >
        <h2 id={titleId} className="font-display text-2xl font-bold">
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
