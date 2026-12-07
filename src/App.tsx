import type { User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav.tsx'
import { DietTab } from './components/diet/DietTab.tsx'
import { Loader } from './components/Loader.tsx'
import { LoginScreen } from './components/LoginScreen.tsx'
import { PlaceholderScreen } from './components/PlaceholderScreen.tsx'
import { ProfileScreen } from './components/ProfileScreen.tsx'
import { TrainingTab } from './components/training/TrainingTab.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { useProfile } from './hooks/useProfile.ts'
import { useTheme } from './hooks/useTheme.ts'
import { readStoredTheme, storeTheme } from './lib/theme.ts'

function SignedOut({ error }: { error: string | null }) {
  useTheme(readStoredTheme())
  return <LoginScreen redirectError={error} />
}

function SignedIn({ user }: { user: User }) {
  const profile = useProfile(user.uid)
  const [tab, setTab] = useState<Tab>('traning')
  // A running workout takes the whole screen; the menu would only invite mis-taps.
  const [immersive, setImmersive] = useState(false)
  useTheme(profile.theme)

  useEffect(() => storeTheme(profile.theme), [profile.theme])

  return (
    <>
      <main className="mx-auto max-w-md px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
        {tab === 'traning' && <TrainingTab uid={user.uid} onImmersiveChange={setImmersive} />}
        {tab === 'kost' && <DietTab uid={user.uid} profile={profile} />}
        {tab === 'oversikt' && (
          <PlaceholderScreen title="Översikt" text="Här ser du veckan: vikt, kalorier och träning." />
        )}
        {tab === 'profil' && <ProfileScreen user={user} profile={profile} />}
      </main>
      {!(immersive && tab === 'traning') && <BottomNav tab={tab} onTabChange={setTab} />}
    </>
  )
}

export default function App() {
  const state = useAuth()
  if (state.status === 'loading') return <Loader />
  if (state.status === 'signedOut') return <SignedOut error={state.error} />
  return <SignedIn user={state.user} />
}
