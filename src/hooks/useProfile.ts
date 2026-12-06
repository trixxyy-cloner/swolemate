import { onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { DEFAULT_PROFILE, parseProfile, profileDoc, type Profile } from '../lib/profile.ts'
import { readStoredTheme } from '../lib/theme.ts'

/** The signed-in person's profile, live. Offline, Firestore answers from the phone's cache. */
export function useProfile(uid: string): Profile {
  // Until Firestore answers, the theme stored on the phone avoids a flash of the wrong theme.
  const [profile, setProfile] = useState<Profile>(() => ({ ...DEFAULT_PROFILE, theme: readStoredTheme() }))

  useEffect(
    () =>
      onSnapshot(
        profileDoc(uid),
        (snapshot) => setProfile(parseProfile(snapshot.data())),
        // A failed listen (e.g. rules not published yet) keeps the defaults instead of crashing.
        (error) => console.error('Could not read profile', error),
      ),
    [uid],
  )

  return profile
}
