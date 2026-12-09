import type { User } from 'firebase/auth'
import { Fragment, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav.tsx'
import { DietTab } from './components/diet/DietTab.tsx'
import { InstallPopup } from './components/InstallPopup.tsx'
import { Loader } from './components/Loader.tsx'
import { LoginScreen } from './components/LoginScreen.tsx'
import { OpenInBrowser } from './components/OpenInBrowser.tsx'
import { PullToRefresh } from './components/PullToRefresh.tsx'
import { ProfileScreen, type ProfilePage } from './components/ProfileScreen.tsx'
import { TodayTab } from './components/TodayTab.tsx'
import { TrainingTab } from './components/training/TrainingTab.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { useBack, useBackAfterReload } from './hooks/useBack.ts'
import { usePreloadedCollections } from './hooks/useCollection.ts'
import { useProfile } from './hooks/useProfile.ts'
import { useTheme } from './hooks/useTheme.ts'
import { isInAppBrowser, isIos, isStandalone } from './lib/browser.ts'
import { readStoredLanguage, setLanguage, storeLanguage, type Language } from './lib/i18n.ts'
import { forgetPlace, readPlace, storePlace } from './lib/lastPlace.ts'
import { newId } from './lib/store.ts'
import type { Template } from './lib/templates.ts'
import { readStoredTheme, storeTheme } from './lib/theme.ts'
import { saveWorkout } from './lib/trainingStore.ts'
import { startWorkout, type Workout } from './lib/workout.ts'

setLanguage(readStoredLanguage())

/**
 * Sets the language while rendering, before any child writes a text. The caller gives its screens the
 * language as key, so a switch builds them anew.
 */
function useLanguage(language: Language): void {
  setLanguage(language)
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
}

function SignedOut({ error }: { error: string | null }) {
  const [language, changeLanguage] = useState(readStoredLanguage)
  useTheme(readStoredTheme())
  useLanguage(language)
  useBackAfterReload()
  useEffect(forgetPlace, [])

  return (
    <Fragment key={language}>
      <LoginScreen
        redirectError={error}
        language={language}
        onLanguageChange={(next) => {
          storeLanguage(next)
          changeLanguage(next)
        }}
      />
      <InstallPopup />
    </Fragment>
  )
}

function SignedIn({ user }: { user: User }) {
  const profile = useProfile(user.uid)
  usePreloadedCollections(user.uid)
  // A refresh stays on the same tab, and in a running workout.
  const [restored] = useState(readPlace)
  const [tab, setTab] = useState<Tab>(restored.tab)
  // Kept here, so switching language (which rebuilds the screens) does not leave the settings.
  const [profilePage, setProfilePage] = useState<ProfilePage>('home')
  // A running workout takes the whole screen; the menu would only invite mis-taps.
  const [immersive, setImmersive] = useState(restored.inWorkout)
  // A workout started from Idag, handed to the training tab so it shows at once instead of after Firestore.
  const [startWith, setStartWith] = useState<Workout | null>(null)
  const language = profile.language ?? readStoredLanguage()
  useTheme(profile.theme)
  useLanguage(language)

  useEffect(() => storeTheme(profile.theme), [profile.theme])
  useEffect(() => storeLanguage(language), [language])
  useEffect(() => storePlace({ tab, inWorkout: immersive && tab === 'traning' }), [tab, immersive])

  // Tapping the open tab counts up, which builds it anew at its start screen.
  const [visit, setVisit] = useState(0)

  function changeTab(next: Tab) {
    if (next === tab) setVisit(visit + 1)
    setTab(next)
    setProfilePage('home')
    setStartWith(null)
  }

  const openWorkout = useCallback(() => {
    setImmersive(true)
    setTab('traning')
  }, [])

  function startFromToday(template: Template) {
    const workout = startWorkout(newId(user.uid, 'workouts'), template, Date.now())
    saveWorkout(user.uid, workout)
    setStartWith(workout)
    openWorkout()
  }

  // Back goes to the first tab, and only from there out of the app.
  useBack(() => changeTab('idag'), tab !== 'idag')
  useBackAfterReload()
  // In braces, as newer browsers return a promise from scrollTo and React would take it for a clean-up.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, visit])

  return (
    <Fragment key={language}>
      <main className="screens mx-auto max-w-md px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
        {tab === 'idag' && (
          <TodayTab
            key={visit}
            uid={user.uid}
            profile={profile}
            onStart={startFromToday}
            onContinue={openWorkout}
            onOpenTraining={() => changeTab('traning')}
            onOpenFood={() => changeTab('kost')}
          />
        )}
        {tab === 'traning' && (
          <TrainingTab
            key={visit}
            uid={user.uid}
            profile={profile}
            startInWorkout={immersive}
            startWith={startWith}
            onImmersiveChange={setImmersive}
          />
        )}
        {tab === 'kost' && <DietTab key={visit} uid={user.uid} profile={profile} />}
        {tab === 'profil' && <ProfileScreen user={user} profile={profile} page={profilePage} onPageChange={setProfilePage} />}
      </main>
      {!(immersive && tab === 'traning') && <BottomNav tab={tab} onTabChange={changeTab} />}
      {/* Not in a workout, where a pull is more likely a slip. */}
      {isStandalone() && isIos(navigator.userAgent) && !(immersive && tab === 'traning') && <PullToRefresh />}
      <InstallPopup />
    </Fragment>
  )
}

export default function App() {
  const state = useAuth()
  if (!isStandalone() && isInAppBrowser(navigator.userAgent)) return <OpenInBrowser />
  if (state.status === 'loading') return <Loader />
  if (state.status === 'signedOut') return <SignedOut error={state.error} />
  return <SignedIn user={state.user} />
}
