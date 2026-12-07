import type { User } from 'firebase/auth'
import type { ReactNode } from 'react'
import { useBack } from '../hooks/useBack.ts'
import { useCollection } from '../hooks/useCollection.ts'
import { useFoods } from '../hooks/useDiet.ts'
import { useNow } from '../hooks/useNow.ts'
import { useScreenScroll } from '../hooks/useScreenScroll.ts'
import { dateKey } from '../lib/dates.ts'
import { formatWhole } from '../lib/foods.ts'
import { t } from '../lib/i18n.ts'
import { parseMealDay } from '../lib/meals.ts'
import { formatGoal, type Profile } from '../lib/profile.ts'
import { dietStreak, trainingStreak } from '../lib/week.ts'
import { parseWorkout } from '../lib/workout.ts'
import { GoalsScreen } from './GoalsScreen.tsx'
import { SettingsScreen } from './SettingsScreen.tsx'
import { MyFoods } from './diet/MyFoods.tsx'
import { ChevronRightIcon, ForkIcon, GearIcon, TargetIcon } from './icons.tsx'

export type ProfilePage = 'home' | 'goals' | 'foods' | 'settings'

type ProfileScreenProps = {
  user: User
  profile: Profile
  page: ProfilePage
  onPageChange: (page: ProfilePage) => void
}

function Stat({ value, label }: { value: number | null; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-surface px-2 py-3.5 text-center">
      <p className="font-display text-4xl leading-none font-extrabold">{value ?? '–'}</p>
      <p className="text-sm leading-tight text-muted">{label}</p>
    </div>
  )
}

type MenuRowProps = { icon: ReactNode; title: string; note: string; onClick: () => void }

function MenuRow({ icon, title, note, onClick }: MenuRowProps) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-18 items-center gap-3.5 border-b border-line px-4 text-left last:border-b-0">
      {icon}
      <span className="flex grow flex-col">
        <span className="text-lg font-semibold">{title}</span>
        <span className="text-sm text-muted">{note}</span>
      </span>
      <ChevronRightIcon className="size-5 shrink-0 text-muted" />
    </button>
  )
}

/** Who you are and how it is going; everything adjustable lives one step further in. */
export function ProfileScreen({ user, profile, page, onPageChange }: ProfileScreenProps) {
  const uid = user.uid
  const { foods, loading } = useFoods(uid)
  const meals = useCollection(uid, 'meals', parseMealDay)
  const workouts = useCollection(uid, 'workouts', parseWorkout)
  const today = dateKey(useNow(60_000))
  const goHome = () => onPageChange('home')
  useBack(goHome, page !== 'home')
  useScreenScroll(page)

  if (page === 'goals') return <GoalsScreen uid={uid} profile={profile} onBack={goHome} />
  if (page === 'settings') return <SettingsScreen uid={uid} profile={profile} onBack={goHome} />
  if (page === 'foods') {
    return <MyFoods uid={uid} foods={foods} proteinOnly={profile.proteinOnly} backLabel={t('Profil')} onBack={goHome} />
  }

  const { proteinOnly, targets, goalWeightKg } = profile
  const goals = [
    goalWeightKg !== null && `${formatGoal(goalWeightKg)} kg`,
    !proteinOnly && `${formatWhole(targets.trainingKcal)} kcal`,
    `${formatWhole(targets.protein)} g protein`,
  ].filter((goal) => goal !== false)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-title leading-none font-extrabold">{t('Profil')}</h1>
        <button
          type="button"
          onClick={() => onPageChange('settings')}
          aria-label={t('Inställningar')}
          className="flex size-11 items-center justify-center rounded-xl bg-surface"
        >
          <GearIcon />
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="size-24 rounded-full object-cover ring-4 ring-plate-blue ring-offset-4 ring-offset-bg"
          />
        ) : (
          <div aria-hidden="true" className="flex size-24 items-center justify-center rounded-full bg-plate-blue">
            <div className="size-8 rounded-full bg-bg" />
          </div>
        )}
        <div className="flex max-w-full flex-col">
          <p className="font-display text-3xl font-bold break-words">{user.displayName ?? user.email}</p>
          <p className="text-sm text-muted">{t('Inloggad med Google')}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <Stat value={workouts.loading ? null : workouts.items.filter((w) => w.finishedAt !== null).length} label={t('Pass totalt')} />
        <Stat value={workouts.loading ? null : trainingStreak(workouts.items, today)} label={t('Träningsveckor i rad')} />
        <Stat value={meals.loading ? null : dietStreak(meals.items, today)} label={t('Kostdagar i rad')} />
      </div>

      <div className="flex flex-col rounded-2xl bg-surface">
        <MenuRow icon={<TargetIcon />} title={t('Mina mål')} note={goals.join(', ')} onClick={() => onPageChange('goals')} />
        <MenuRow
          icon={<ForkIcon />}
          title={t('Mina livsmedel')}
          note={loading ? '–' : t(foods.length === 1 ? '{n} sparat' : '{n} sparade', { n: foods.length })}
          onClick={() => onPageChange('foods')}
        />
      </div>
    </div>
  )
}
