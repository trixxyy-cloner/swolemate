import type { User } from 'firebase/auth'
import { useState, type ReactNode } from 'react'
import { useFoods } from '../hooks/useDiet.ts'
import { signOut } from '../lib/auth.ts'
import { getLanguage, storeLanguage, t, type Language } from '../lib/i18n.ts'
import { LIMITS, saveProfile, type Profile, type Targets } from '../lib/profile.ts'
import { storeTheme, type ThemeChoice } from '../lib/theme.ts'
import { GoalRow } from './GoalRow.tsx'
import { LanguagePicker } from './LanguagePicker.tsx'
import { SourcesSheet } from './SourcesSheet.tsx'
import { ThemePicker } from './ThemePicker.tsx'
import { MyFoods } from './diet/MyFoods.tsx'

type ProfileScreenProps = { user: User; profile: Profile }

// Offline the write waits for signal; Firestore already shows it locally, so it is never awaited.
function save(uid: string, patch: Parameters<typeof saveProfile>[1]) {
  saveProfile(uid, patch).catch((error: unknown) => console.error('Could not save profile', error))
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      {children}
    </section>
  )
}

export function ProfileScreen({ user, profile }: ProfileScreenProps) {
  const uid = user.uid
  const { foods, loading } = useFoods(uid)
  const [showFoods, setShowFoods] = useState(false)
  const [showSources, setShowSources] = useState(false)
  const saveTarget = (key: keyof Targets) => (value: number | null) => {
    if (value !== null) save(uid, { targets: { [key]: value } })
  }

  function changeTheme(theme: ThemeChoice) {
    storeTheme(theme)
    save(uid, { theme })
  }

  function changeLanguage(language: Language) {
    storeLanguage(language)
    save(uid, { language })
  }

  if (showFoods) {
    return (
      <MyFoods uid={uid} foods={foods} proteinOnly={profile.proteinOnly} backLabel={t('Profil')} onBack={() => setShowFoods(false)} />
    )
  }

  const contentRow = 'flex min-h-14 w-full items-center justify-between gap-3 border-b border-line px-4 text-left last:border-b-0'

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-title leading-none font-extrabold">{t('Profil')}</h1>

      <div className="flex items-center gap-3.5 rounded-2xl bg-surface px-4 py-3.5">
        {user.photoURL ? (
          <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-13 rounded-full object-cover" />
        ) : (
          <div aria-hidden="true" className="flex size-13 items-center justify-center rounded-full bg-plate-blue">
            <div className="size-4.5 rounded-full bg-surface" />
          </div>
        )}
        <div className="flex flex-col">
          <p className="text-lg font-semibold">{user.displayName ?? user.email}</p>
          <p className="text-sm text-muted">{t('Inloggad med Google')}</p>
        </div>
      </div>

      <Section title={t('Mina mål')}>
        <div className="rounded-2xl bg-surface">
          <GoalRow
            label={t('Målvikt')}
            unit="kg"
            value={profile.goalWeightKg}
            limits={LIMITS.weight}
            optional
            onSave={(goalWeightKg) => save(uid, { goalWeightKg })}
          />
          <GoalRow label={t('Kalorier, träningsdag')} unit="kcal" value={profile.targets.trainingKcal} limits={LIMITS.kcal} onSave={saveTarget('trainingKcal')} />
          <GoalRow label={t('Kalorier, vilodag')} unit="kcal" value={profile.targets.restKcal} limits={LIMITS.kcal} onSave={saveTarget('restKcal')} />
          <GoalRow label={t('Protein per dag')} unit="g" value={profile.targets.protein} limits={LIMITS.protein} onSave={saveTarget('protein')} />
          <GoalRow label={t('Kolhydrater per dag')} unit="g" value={profile.targets.carbs} limits={LIMITS.carbs} onSave={saveTarget('carbs')} />
          <GoalRow label={t('Fett per dag')} unit="g" value={profile.targets.fat} limits={LIMITS.fat} onSave={saveTarget('fat')} />
          <div className="flex min-h-14 items-center justify-between px-4">
            <span id="protein-only">{t('Räkna bara protein')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={profile.proteinOnly}
              aria-labelledby="protein-only"
              onClick={() => save(uid, { proteinOnly: !profile.proteinOnly })}
              className={`flex h-8 w-13 rounded-full p-0.75 ${profile.proteinOnly ? 'justify-end bg-plate-blue' : 'justify-start bg-muted'}`}
            >
              <span className="size-6.5 rounded-full bg-white" />
            </button>
          </div>
        </div>
      </Section>

      <Section title={t('Utseende')}>
        <ThemePicker value={profile.theme} onChange={changeTheme} />
      </Section>

      <Section title={t('Språk')}>
        <LanguagePicker value={getLanguage()} onChange={changeLanguage} />
      </Section>

      <Section title={t('Mitt innehåll')}>
        <div className="rounded-2xl bg-surface">
          <button type="button" onClick={() => setShowFoods(true)} className={contentRow}>
            {t('Mina livsmedel')}
            {!loading && <span className="text-muted">{t(foods.length === 1 ? '{n} sparat' : '{n} sparade', { n: foods.length })}</span>}
          </button>
          <button type="button" onClick={() => setShowSources(true)} className={contentRow}>
            {t('Källor för näringsdata')}
          </button>
        </div>
      </Section>

      <button
        type="button"
        onClick={() => void signOut()}
        className="h-12 rounded-2xl bg-surface text-base font-semibold text-plate-red"
      >
        {t('Logga ut')}
      </button>

      {showSources && <SourcesSheet onClose={() => setShowSources(false)} />}
    </div>
  )
}
