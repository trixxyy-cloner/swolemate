import { expect, test, vi } from 'vitest'

const initializeAuth = vi.fn((_app: unknown, _options: Record<string, unknown>) => ({}))
vi.mock('firebase/app', () => ({ initializeApp: vi.fn(() => ({})) }))
vi.mock('firebase/firestore', () => ({ initializeFirestore: vi.fn(), persistentLocalCache: vi.fn() }))
vi.mock('firebase/auth', () => ({
  initializeAuth,
  getAuth: vi.fn(() => ({})),
  indexedDBLocalPersistence: 'indexedDB',
  browserLocalPersistence: 'local',
}))
vi.stubGlobal('window', { location: { host: 'example.test' } })

test('auth starts without the popup/redirect resolver, so a weak signal never delays opening the app', async () => {
  await import('./firebase.ts')
  expect(initializeAuth).toHaveBeenCalledTimes(1)
  const options = initializeAuth.mock.calls[0]?.[1]
  expect(options?.persistence).toEqual(['indexedDB', 'local'])
  expect(options?.popupRedirectResolver).toBeUndefined()
})
