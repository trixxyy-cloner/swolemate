import type { User } from 'firebase/auth'
import { Fragment, useEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav.tsx'
import { DietTab } from './components/diet/DietTab.tsx'
import { Loader } from './components/Loader.tsx'
import { LoginScreen } from './components/LoginScreen.tsx'
import { ProfileScreen } from './components/ProfileScreen.tsx'
import { OverviewTab } from './components/overview/OverviewTab.tsx'
import { TrainingTab } from './components/training/TrainingTab.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { useProfile } from './hooks/useProfile.ts'
import { useTheme } from './hooks/useTheme.ts'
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
    <LoginScreen
      key={language}
      redirectError={error}
      language={language}
      onLanguageChange={(next) => {
        storeLanguage(next)
        changeLanguage(next)
      }}
    />
  )
}

function SignedIn({ user }: { user: User }) {
  const profile = useProfile(user.uid)
  const [tab, setTab] = useState<Tab>('traning')
  // A running workout takes the whole screen; the menu would only invite mis-taps.
  const [immersive, setImmersive] = useState(false)
  const language = profile.language ?? readStoredLanguage()
  useTheme(profile.theme)
  useLanguage(language)

  useEffect(() => storeTheme(profile.theme), [profile.theme])
  useEffect(() => storeLanguage(language), [language])

  return (
    <Fragment key={language}>
      <main className="mx-auto max-w-md px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
        {tab === 'traning' && <TrainingTab uid={user.uid} onImmersiveChange={setImmersive} />}
        {tab === 'kost' && <DietTab uid={user.uid} profile={profile} />}
        {tab === 'oversikt' && <OverviewTab uid={user.uid} profile={profile} />}
        {tab === 'profil' && <ProfileScreen user={user} profile={profile} />}
      </main>
      {!(immersive && tab === 'traning') && <BottomNav tab={tab} onTabChange={setTab} />}
    </Fragment>
  )
}

export default function App() {
  const state = useAuth()
  if (state.status === 'loading') return <Loader />
  if (state.status === 'signedOut') return <SignedOut error={state.error} />
  return <SignedIn user={state.user} />
}
