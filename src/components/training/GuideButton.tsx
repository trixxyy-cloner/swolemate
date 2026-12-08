import { useState } from 'react'
import { GUIDES } from '../../data/guides.ts'
import type { Exercise } from '../../lib/exercises.ts'
import { getLanguage, t } from '../../lib/i18n.ts'
import { InfoIcon } from '../icons.tsx'
import { Sheet, linkButton, secondaryButton } from './ui.tsx'

type GuideButtonProps = {
  exercise: Exercise
  /** Only the icon, for rows in a list. */
  compact?: boolean
}

/** Opens how the exercise is done. People's own exercises have no guide, so they get no button. */
export function GuideButton({ exercise, compact = false }: GuideButtonProps) {
  const [open, setOpen] = useState(false)
  const guide = GUIDES[exercise.id]?.[getLanguage()]
  if (!guide) return null
  const [works, start, move, back, tip] = guide

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('Så gör du {name}', { name: exercise.name })}
        className={compact ? 'flex size-11 shrink-0 items-center justify-center text-link' : `${linkButton} shrink-0 gap-1.5`}
      >
        <InfoIcon className="size-5" />
        {!compact && t('Så gör du')}
      </button>
      {open && (
        <Sheet title={exercise.name} onClose={() => setOpen(false)}>
          <p className="text-muted">{t('Tränar: {muscles}', { muscles: works })}</p>
          <ol className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
            {[start, move, back].map((step, i) => (
              <li key={step} className="flex gap-3">
                <span aria-hidden="true" className="w-4 shrink-0 font-display text-2xl leading-6 font-extrabold">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="rounded-2xl bg-tint p-4">
            <p className="font-semibold">{t('Tänk på')}</p>
            <p>{tip}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className={`${secondaryButton} shrink-0`}>
            {t('Stäng')}
          </button>
        </Sheet>
      )}
    </>
  )
}
