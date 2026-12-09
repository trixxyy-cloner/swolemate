import { formatClock } from '../../lib/workout.ts'
import { t } from '../../lib/i18n.ts'
import { groupLabel, primaryButton } from './ui.tsx'

type RestScreenProps = {
  remaining: number
  total: number
  /** What comes after the rest, such as "Bänkpress, set 3". */
  nextTitle: string
  /** Its weight and reps, empty when the workout is done. */
  nextDetail: string
  onExtend: () => void
  onSkip: () => void
  /** Back to the workout screen while the rest goes on, to change the next set. */
  onChange: () => void
}

const RADIUS = 112
const CIRCLE = 2 * Math.PI * RADIUS

/** The pause between sets fills the screen: a calm clock, and what comes next. */
export function RestScreen({ remaining, total, nextTitle, nextDetail, onExtend, onSkip, onChange }: RestScreenProps) {
  const left = total > 0 ? remaining / total : 0
  const pill = 'min-h-11 rounded-full bg-surface px-4.5 text-[15px] font-semibold'

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-6">
      <div className="mt-4 flex flex-col items-center gap-2 text-center">
        <p className="text-muted">{t('Bra! Setet är sparat. Vila en stund.')}</p>
        <div className="relative mt-4 size-62.5">
          <svg aria-hidden="true" viewBox="0 0 250 250" className="size-full -rotate-90">
            <circle cx="125" cy="125" r={RADIUS} fill="none" strokeWidth="12" className="stroke-surface" />
            <circle
              cx="125"
              cy="125"
              r={RADIUS}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={CIRCLE}
              strokeDashoffset={CIRCLE * (1 - left)}
              className="stroke-accent transition-[stroke-dashoffset] duration-300 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span role="timer" className="text-[64px] leading-none font-extrabold tracking-tight">
              {formatClock(remaining)}
            </span>
            <span className="mt-1.5 text-[15px] text-muted">{t('kvar av {time}', { time: formatClock(total) })}</span>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5">
          <button type="button" onClick={onExtend} className={pill}>
            +30 s
          </button>
          <button type="button" onClick={onSkip} className={pill}>
            {t('Hoppa över')}
          </button>
        </div>
      </div>

      <section className="mt-auto flex flex-col gap-3.5 rounded-3xl bg-surface p-5">
        <h2 className={groupLabel}>{t('Nästa på tur')}</h2>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <p className="text-[22px] font-bold">{nextTitle}</p>
            {nextDetail && <p className="text-[15px] text-muted">{nextDetail}</p>}
          </div>
          <button type="button" onClick={onChange} className="min-h-11 shrink-0 text-[15px] font-bold text-link">
            {t('Ändra')}
          </button>
        </div>
        <button type="button" onClick={onSkip} className={primaryButton}>
          {t('Jag är redo')}
        </button>
      </section>
    </div>
  )
}
