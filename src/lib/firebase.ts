import { initializeApp } from 'firebase/app'
import { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore'

// These values identify the Firebase project and are meant to be public;
// access is controlled by firestore.rules, not by hiding them.
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  // The live app serves Firebase's sign-in pages itself (vercel.json proxies /__/auth), because
  // Safari and the home-screen app block the storage a separate sign-in domain would need.
  authDomain: import.meta.env.PROD ? window.location.host : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})

// No popup/redirect resolver here: getAuth() would load Google's sign-in iframe at every start and
// wait for it, so a weak signal in the gym could hold the app on the loader. Sign-in passes it instead.
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })

// The local cache lets the app open instantly and keep working without signal in the gym.
export const db = initializeFirestore(app, { localCache: persistentLocalCache() })
