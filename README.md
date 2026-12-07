# Swolemate

Training and diet tracking PWA for me and my gym friends. React + Vite + Tailwind + Firebase (free Spark plan), hosted on Vercel.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the Firebase web config.
3. `npm run dev` (sign-in opens in a popup locally; the live app redirects to Google)

Checks: `npm run lint`, `npm test`, `npm run build`.

Food data: `npm run fetch-foods` downloads Livsmedelsverket's database (CC BY 4.0) into `public/data/livsmedel.json`. Run it when they publish a new version.

Design and plans: `docs/superpowers/`.

## Deploy (Vercel + Firebase, one-time)

1. Publish `firestore.rules` in Firebase console → Firestore Database → Rules (before anything else, or saves are denied).
2. Vercel: import the GitHub repo, add the four `VITE_FIREBASE_*` env vars, deploy.
3. Firebase console → Authentication → Settings → Authorized domains: add the Vercel domain (e.g. `swolemate.vercel.app`).
4. Google Cloud console → APIs & Services → Credentials → the "Web client (auto created by Google Service)" OAuth client → Authorized redirect URIs: add `https://<vercel-domain>/__/auth/handler`. The live app serves Firebase's sign-in pages through `vercel.json`, so Google must be allowed to send people back there; without it Google shows `redirect_uri_mismatch`.

Sign-in only works on authorized domains: `npm run dev` (localhost) and the production domain. `npm run preview` and Vercel preview URLs use the proxied auth domain and are not authorized, so sign-in fails there.
