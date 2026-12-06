import { expect, test, vi } from 'vitest'

const signInWithPopup = vi.fn(async () => ({}))
const signInWithRedirect = vi.fn(async () => {})
vi.mock('./firebase.ts', () => ({ auth: {} }))
vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: class {
    setCustomParameters() {}
  },
  browserPopupRedirectResolver: 'resolver',
  getRedirectResult: vi.fn(),
  signInWithPopup,
  signInWithRedirect,
  signOut: vi.fn(),
}))

test('development signs in with a popup, since the dev server has no https for the redirect sign-in pages', async () => {
  const { signInWithGoogle } = await import('./auth.ts')
  await signInWithGoogle()
  expect(signInWithPopup).toHaveBeenCalledTimes(1)
  expect(signInWithRedirect).not.toHaveBeenCalled()
})
