import { useState } from 'react'
import { GUIDES } from '../../data/guides.ts'
import type { Exercise } from '../../lib/exercises.ts'
import { getLanguage, t } from '../../lib/i18n.ts'
import { InfoIcon } from '../icons.tsx'
import { Sheet, linkButton, primaryButton } from './ui.tsx'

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
          <ol className="flex flex-col gap-4 py-2">
            {[start, move, back].map((step, i) => (
              <li key={step} className="flex gap-3.5 leading-relaxed">
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[15px] font-extrabold ${i === 0 ? 'bg-accent text-on-accent' : 'bg-surface'}`}
                >
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-1 rounded-2xl bg-surface px-4.5 py-4">
            <p className="text-sm font-bold text-link">{t('Tänk på')}</p>
            <p className="leading-relaxed">{tip}</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className={`${primaryButton} mt-2 shrink-0`}>
            {t('Uppfattat')}
          </button>
        </Sheet>
      )}
    </>
  )
}
