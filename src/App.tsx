import { Loader } from './components/Loader.tsx'
import { LoginScreen } from './components/LoginScreen.tsx'
import { useAuth } from './hooks/useAuth.ts'

export default function App() {
  const state = useAuth()
  if (state.status === 'loading') return <Loader />
  if (state.status === 'signedOut') return <LoginScreen redirectError={state.error} />
  return <main className="p-6 text-2xl font-bold">Inloggad som {state.user.displayName}</main>
}
