import { onAuthStateChanged, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { finishRedirectSignIn } from '../lib/auth.ts'
import { auth } from '../lib/firebase.ts'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut'; error: string | null }
  | { status: 'signedIn'; user: User }

// Module level, because React runs effects twice in development and the redirect result can only be read once.
const redirectResult = finishRedirectSignIn()

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [redirectDone, setRedirectDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void redirectResult.then((message) => {
      setError(message)
      setRedirectDone(true)
    })
    return onAuthStateChanged(auth, setUser)
  }, [])

  // Waiting for the redirect keeps the login screen from flashing while coming back from Google.
  if (user === undefined || !redirectDone) return { status: 'loading' }
  if (user === null) return { status: 'signedOut', error }
  return { status: 'signedIn', user }
}
