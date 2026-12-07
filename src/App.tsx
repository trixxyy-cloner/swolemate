import type { User } from 'firebase/auth'
import { Fragment, useEffect, useLayoutEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav.tsx'
import { DietTab } from './components/diet/DietTab.tsx'
import { InstallPopup } from './components/InstallPopup.tsx'
import { Loader } from './components/Loader.tsx'
import { LoginScreen } from './components/LoginScreen.tsx'
import { OpenInBrowser } from './components/OpenInBrowser.tsx'
import { ProfileScreen, type ProfilePage } from './components/ProfileScreen.tsx'
import { OverviewTab } from './components/overview/OverviewTab.tsx'
import { TrainingTab } from './components/training/TrainingTab.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { useBack } from './hooks/useBack.ts'
import { useProfile } from './hooks/useProfile.ts'
import { useTheme } from './hooks/useTheme.ts'
import { isInAppBrowser, isStandalone } from './lib/browser.ts'
import { readStoredLanguage, setLanguage, storeLanguage, type Language } from './lib/i18n.ts'
import { readStoredTheme, storeTheme } from './lib/theme.ts'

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
  const [tab, setTab] = useState<Tab>('traning')
  // Kept here, so switching language (which rebuilds the screens) does not leave the settings.
  const [profilePage, setProfilePage] = useState<ProfilePage>('home')
  // A running workout takes the whole screen; the menu would only invite mis-taps.
  const [immersive, setImmersive] = useState(false)
  const language = profile.language ?? readStoredLanguage()
  useTheme(profile.theme)
  useLanguage(language)

  useEffect(() => storeTheme(profile.theme), [profile.theme])
  useEffect(() => storeLanguage(language), [language])

  // Tapping the open tab counts up, which builds it anew at its start screen.
  const [visit, setVisit] = useState(0)

  function changeTab(next: Tab) {
    if (next === tab) setVisit(visit + 1)
    setTab(next)
    setProfilePage('home')
  }

  // Back goes to the first tab, and only from there out of the app.
  useBack(() => changeTab('traning'), tab !== 'traning')
  // In braces, as newer browsers return a promise from scrollTo and React would take it for a clean-up.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, visit])

  return (
    <Fragment key={language}>
      <main className="mx-auto max-w-md px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
        {tab === 'traning' && <TrainingTab key={visit} uid={user.uid} onImmersiveChange={setImmersive} />}
        {tab === 'kost' && <DietTab key={visit} uid={user.uid} profile={profile} />}
        {tab === 'oversikt' && <OverviewTab key={visit} uid={user.uid} profile={profile} />}
        {tab === 'profil' && <ProfileScreen user={user} profile={profile} page={profilePage} onPageChange={setProfilePage} />}
      </main>
      {!(immersive && tab === 'traning') && <BottomNav tab={tab} onTabChange={changeTab} />}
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
