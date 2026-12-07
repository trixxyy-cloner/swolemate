import { t } from '../lib/i18n.ts'
import { LIMITS, saveProfile, type Profile, type Targets } from '../lib/profile.ts'
import { GoalRow } from './GoalRow.tsx'
import { Section } from './Section.tsx'
import { ScreenHeader } from './training/ui.tsx'

type GoalsScreenProps = { uid: string; profile: Profile; onBack: () => void }

export function GoalsScreen({ uid, profile, onBack }: GoalsScreenProps) {
  const { targets, proteinOnly } = profile
  const saveTarget = (key: keyof Targets) => (value: number | null) => {
    if (value !== null) saveProfile(uid, { targets: { [key]: value } })
  }

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader title={t('Profil')} onBack={onBack} />
      <h1 className="font-display text-title leading-none font-extrabold">{t('Mina mål')}</h1>

      <Section title={t('Vikt')}>
        <div className="rounded-2xl bg-surface">
          <GoalRow
            label={t('Målvikt')}
            unit="kg"
            value={profile.goalWeightKg}
            limits={LIMITS.weight}
            optional
            onSave={(goalWeightKg) => saveProfile(uid, { goalWeightKg })}
          />
        </div>
      </Section>

      <Section title={t('Kalorier per dag')}>
        <div className="rounded-2xl bg-surface">
          <GoalRow label={t('Träningsdag')} unit="kcal" value={targets.trainingKcal} limits={LIMITS.kcal} onSave={saveTarget('trainingKcal')} />
          <GoalRow label={t('Vilodag')} unit="kcal" value={targets.restKcal} limits={LIMITS.kcal} onSave={saveTarget('restKcal')} />
        </div>
      </Section>

      <Section title={t('Näring per dag')}>
        <div className="rounded-2xl bg-surface">
          <GoalRow label={t('Protein')} unit="g" value={targets.protein} limits={LIMITS.protein} onSave={saveTarget('protein')} />
          <GoalRow label={t('Kolhydrater')} unit="g" value={targets.carbs} limits={LIMITS.carbs} onSave={saveTarget('carbs')} />
          <GoalRow label={t('Fett')} unit="g" value={targets.fat} limits={LIMITS.fat} onSave={saveTarget('fat')} />
        </div>
      </Section>

      <div className="flex min-h-14 items-center justify-between rounded-2xl bg-surface px-4">
        <span id="protein-only">{t('Räkna bara protein')}</span>
        <button
          type="button"
          role="switch"
          aria-checked={proteinOnly}
          aria-labelledby="protein-only"
          onClick={() => saveProfile(uid, { proteinOnly: !proteinOnly })}
          className={`flex h-8 w-13 rounded-full p-0.75 ${proteinOnly ? 'justify-end bg-plate-blue' : 'justify-start bg-muted'}`}
        >
          <span className="size-6.5 rounded-full bg-white" />
        </button>
      </div>
    </div>
  )
}
