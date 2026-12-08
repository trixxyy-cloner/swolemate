import { PROGRAMS, type Program } from '../../data/programs.ts'
import { findExercise, type Exercise } from '../../lib/exercises.ts'
import { t } from '../../lib/i18n.ts'
import { missingTemplates, programTemplates } from '../../lib/programs.ts'
import type { Template } from '../../lib/templates.ts'
import { CheckIcon } from '../icons.tsx'
import { GuideButton } from './GuideButton.tsx'
import { ScreenHeader, primaryButton } from './ui.tsx'

type ProgramListProps = {
  templates: Template[]
  exercises: Exercise[]
  onAdd: (templates: Template[]) => void
  onBack: () => void
}

/** Ready-made beginner programs, for the gym and for home. */
export function ProgramList({ templates, exercises, onAdd, onBack }: ProgramListProps) {
  const places = [
    { place: 'gym', title: t('På gymmet') },
    { place: 'home', title: t('Hemma') },
  ] as const

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader title={t('Träning')} onBack={onBack} />
      <h1 className="font-display text-title leading-none font-extrabold">{t('Färdiga program')}</h1>

      <ul className="flex list-disc flex-col gap-1.5 rounded-2xl bg-tint py-3.5 pr-4 pl-8">
        <li>{t('Träna 2 till 3 dagar i veckan, med minst en vilodag emellan.')}</li>
        <li>{t('Varva pass A och B. Appen föreslår det som står på tur.')}</li>
        <li>{t('Välj en vikt där du hade orkat ett par reps till.')}</li>
        <li>{t('Tränar du en sida i taget räknas reps per sida.')}</li>
      </ul>

      {places.map(({ place, title }) => (
        <section key={place} className="flex flex-col gap-2.5">
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          {PROGRAMS.filter((program) => program.place === place).map((program) => (
            <ProgramCard key={program.id} program={program} templates={templates} exercises={exercises} onAdd={onAdd} />
          ))}
        </section>
      ))}
    </div>
  )
}

type ProgramCardProps = Omit<ProgramListProps, 'onBack'> & { program: Program }

function ProgramCard({ program, templates, exercises, onAdd }: ProgramCardProps) {
  const added = missingTemplates(program, templates, 0).length === 0

  return (
    <article aria-label={t(program.name)} className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-display text-3xl leading-none font-extrabold">{t(program.name)}</h3>
        <p className="text-muted">{t(program.description)}</p>
      </div>

      {programTemplates(program, 0).map((template) => (
        <details key={template.id} className="rounded-xl bg-bg px-3.5">
          <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
            {template.name}, {template.exercises.length} {t('övningar')}
          </summary>
          <ul className="flex flex-col pb-2">
            {template.exercises.map(({ exerciseId, sets, reps }) => {
              const exercise = findExercise(exercises, exerciseId)
              return (
                <li key={exerciseId} className="flex items-center gap-1">
                  <span className="grow">{exercise.name}</span>
                  <span className="shrink-0 text-muted">
                    {sets} × {reps}
                    {exercise.kind === 'time' && ' s'}
                  </span>
                  <GuideButton exercise={exercise} compact />
                </li>
              )
            })}
          </ul>
        </details>
      ))}

      {added ? (
        <p className="flex min-h-11 items-center justify-center gap-2 font-semibold">
          <CheckIcon className="size-5.5 text-plate-green" />
          {t('Finns i dina scheman')}
        </p>
      ) : (
        <button type="button" onClick={() => onAdd(missingTemplates(program, templates, Date.now()))} className={primaryButton}>
          {t('Välj programmet')}
        </button>
      )}
    </article>
  )
}
