import { FirebaseError } from 'firebase/app'
import { describe, expect, test, vi } from 'vitest'

// errorMessage needs no Firebase connection; this keeps the test from starting one.
vi.mock('./firebase.ts', () => ({ auth: {} }))

const { errorMessage } = await import('./auth.ts')

describe('errorMessage', () => {
  test('no network', () => {
    expect(errorMessage(new FirebaseError('auth/network-request-failed', ''))).toBe(
      'Ingen anslutning. Försök igen när du har nät.',
    )
  })

  test('cancelled sign-in', () => {
    expect(errorMessage(new FirebaseError('auth/redirect-cancelled-by-user', ''))).toBe('Inloggningen avbröts.')
  })

  test('too many attempts', () => {
    expect(errorMessage(new FirebaseError('auth/too-many-requests', ''))).toBe(
      'För många försök. Vänta en stund och försök igen.',
    )
  })

  test('unknown Firebase error', () => {
    expect(errorMessage(new FirebaseError('auth/whatever', ''))).toBe('Inloggningen misslyckades. Försök igen.')
  })

  test('error that is not from Firebase', () => {
    expect(errorMessage(new Error('x'))).toBe('Något gick fel. Försök igen.')
  })
})
