import type { User } from 'firebase/auth'
import { useState, type ReactNode } from 'react'
import { useFoods } from '../hooks/useDiet.ts'
import { signOut } from '../lib/auth.ts'
import { LIMITS, saveProfile, type Profile, type Targets } from '../lib/profile.ts'
import { storeTheme, type ThemeChoice } from '../lib/theme.ts'
import { GoalRow } from './GoalRow.tsx'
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

  if (showFoods) {
    return (
      <MyFoods uid={uid} foods={foods} proteinOnly={profile.proteinOnly} backLabel="Profil" onBack={() => setShowFoods(false)} />
    )
  }

  const contentRow = 'flex min-h-14 w-full items-center justify-between gap-3 border-b border-line px-4 text-left last:border-b-0'

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-title leading-none font-extrabold">Profil</h1>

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
          <p className="text-sm text-muted">Inloggad med Google</p>
        </div>
      </div>

      <Section title="Mina mål">
        <div className="rounded-2xl bg-surface">
          <GoalRow
            label="Målvikt"
            unit="kg"
            value={profile.goalWeightKg}
            limits={LIMITS.weight}
            optional
            onSave={(goalWeightKg) => save(uid, { goalWeightKg })}
          />
          <GoalRow label="Kalorier, träningsdag" unit="kcal" value={profile.targets.trainingKcal} limits={LIMITS.kcal} onSave={saveTarget('trainingKcal')} />
          <GoalRow label="Kalorier, vilodag" unit="kcal" value={profile.targets.restKcal} limits={LIMITS.kcal} onSave={saveTarget('restKcal')} />
          <GoalRow label="Protein per dag" unit="g" value={profile.targets.protein} limits={LIMITS.protein} onSave={saveTarget('protein')} />
          <GoalRow label="Kolhydrater per dag" unit="g" value={profile.targets.carbs} limits={LIMITS.carbs} onSave={saveTarget('carbs')} />
          <GoalRow label="Fett per dag" unit="g" value={profile.targets.fat} limits={LIMITS.fat} onSave={saveTarget('fat')} />
          <div className="flex min-h-14 items-center justify-between px-4">
            <span id="protein-only">Räkna bara protein</span>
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

      <Section title="Utseende">
        <ThemePicker value={profile.theme} onChange={changeTheme} />
      </Section>

      <Section title="Mitt innehåll">
        <div className="rounded-2xl bg-surface">
          <button type="button" onClick={() => setShowFoods(true)} className={contentRow}>
            Mina livsmedel
            {!loading && <span className="text-muted">{foods.length} {foods.length === 1 ? 'sparat' : 'sparade'}</span>}
          </button>
          <button type="button" onClick={() => setShowSources(true)} className={contentRow}>
            Källor för näringsdata
          </button>
        </div>
      </Section>

      <button
        type="button"
        onClick={() => void signOut()}
        className="h-12 rounded-2xl bg-surface text-base font-semibold text-plate-red"
      >
        Logga ut
      </button>

      {showSources && <SourcesSheet onClose={() => setShowSources(false)} />}
    </div>
  )
}
