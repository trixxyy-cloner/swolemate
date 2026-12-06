import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { auth } from './firebase.ts'

const google = new GoogleAuthProvider()
google.setCustomParameters({ prompt: 'select_account' })

/** Leaves the app for Google's sign-in page; finishRedirectSignIn handles the way back. */
export async function signInWithGoogle(): Promise<void> {
  // The redirect needs the sign-in pages on the app's own https host (vercel.json); the dev server is
  // plain http, so local development uses a popup instead.
  if (import.meta.env.DEV) {
    await signInWithPopup(auth, google, browserPopupRedirectResolver)
    return
  }
  await signInWithRedirect(auth, google, browserPopupRedirectResolver)
}

/** Called once at startup; returns a message to show when the Google sign-in failed. */
export async function finishRedirectSignIn(): Promise<string | null> {
  try {
    await getRedirectResult(auth, browserPopupRedirectResolver)
    return null
  } catch (error) {
    return errorMessage(error)
  }
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth)
}

export function errorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) return 'Något gick fel. Försök igen.'
  switch (error.code) {
    case 'auth/network-request-failed':
      return 'Ingen anslutning. Försök igen när du har nät.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/redirect-cancelled-by-user':
      return 'Inloggningen avbröts.'
    case 'auth/too-many-requests':
      return 'För många försök. Vänta en stund och försök igen.'
    default:
      return 'Inloggningen misslyckades. Försök igen.'
  }
}
