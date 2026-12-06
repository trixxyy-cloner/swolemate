# Swolemate Phase 1 – Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An installable, offline-capable PWA where a person signs in with Google, moves between four tabs, and edits their profile (goals, protein-only mode, light/dark/system theme), stored per user in Firestore.

**Architecture:** React SPA without a router (tab state in `App`), Firebase Auth via redirect (proxied through Vercel like Födelsedagskollen), Firestore with persistent local cache. The profile is the document `users/{uid}`; later phases add subcollections under it. Theme colors are CSS variables switched by `data-theme` on `<html>` and exposed as Tailwind tokens.

**Tech Stack:** React 19, Vite, TypeScript (strict), Tailwind v4 (`@tailwindcss/vite`), Firebase JS SDK (auth + firestore), `vite-plugin-pwa`, `@vite-pwa/assets-generator`, oxlint, vitest, npm.

**Spec:** `docs/superpowers/specs/2026-12-06-swolemate-design.md`
**Visual design:** https://claude.ai/artifact/4ocwBxJgwhRgFwKMoyDdcq (screens Logga in, Profil, bottom nav; light + dark rows)

**Reference project:** `../fodelsedagskollen` – copy its patterns (firebase.ts, redirect sign-in, `vercel.json` auth proxy, self-hosted fonts, oxlint config) rather than inventing new ones. Drop everything about anonymous users, push and languages: Swolemate has none.

## Global Constraints

- 0 kr: Firebase Spark plan only (Auth + Firestore, no Cloud Functions), Vercel free.
- UI copy in Swedish; code, comments, commits in English. No Co-Authored-By / "Generated with" lines in commits or PRs.
- Strict TypeScript: no `any`, no `@ts-ignore`.
- Env vars via `import.meta.env.VITE_*`; `.env.local` is gitignored; `.env.example` lists the keys.
- Colors (light / dark): bg `#F1F2EE`/`#14181C`, surface `#FFFFFF`/`#1F252B`, ink `#1D2228`/`#EEF0EC`, muted `#5B636B`/`#A3AAB1`, line `#E3E5E0`/`#2E353C`, hero `#1D2228`/`#2A323A`, link `#1F5FBF`/`#7AA7F0`. Constant plate colors: red `#D2362B`, blue `#1F5FBF` (primary buttons, white text), yellow `#F2B705`, green `#2E8B57`.
- Fonts: Barlow (400/500/600) for text, Barlow Condensed (700/800) for headings and numbers; self-hosted woff2 in `public/fonts` so they work offline.
- Touch targets ≥ 44 px; visible keyboard focus.
- Firestore: every user reads/writes only `users/{uid}` and below.
- Verify every task with `npm run lint`, `npm test`, `npm run build`.

## Review Focus

1. **Opening the app with no signal** after a previous sign-in: the app shows the cached profile, never an endless spinner. → manual check in Task 7.
2. **Bad goal input** (empty, `abc`, negative, `99999`, decimals with comma `82,5`): the saved value stays valid; the field reverts or clamps. → `parseGoalInput` tests in Task 4.
3. **Missing or partial profile document** (brand-new user, field from a future version, wrong type): every field falls back to its default on its own. → `parseProfile` tests in Task 4.
4. **Theme "Som telefonen" while the phone switches to dark** mid-session: the app follows live. → `resolveTheme` tests in Task 2 plus manual check in Task 7.
5. **Sign-in cancelled or failing** (closed Google page, no network): the login screen shows a Swedish message and the button works again. → `errorMessage` tests in Task 3.

---

### Task 1: Project scaffold

**Files:**
- Create: Vite React-TS project in the repo root (`package.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, tsconfigs), `.oxlintrc.json` (copy from Födelsedagskollen), `.gitignore` (Vite default + `.env.local`, `dist`), `.env.example`, `src/env.d.ts`, `src/lib/smoke.test.ts`

**Interfaces:**
- Produces: scripts `dev`, `build` (`tsc -b && vite build`), `lint` (`oxlint`), `test` (`vitest run`), `preview`.

- [ ] **Step 1:** In the existing `swolemate` folder (it already holds `docs/`), run `npm create vite@latest . -- --template react-ts`, keep `docs/`.
- [ ] **Step 2:** `npm install`, then `npm install firebase @tailwindcss/vite tailwindcss` and `npm install -D vitest oxlint vite-plugin-pwa @vite-pwa/assets-generator`. Remove ESLint packages/config from the template.
- [ ] **Step 3:** Add `tailwindcss()` to `vite.config.ts`; `src/index.css` starts with `@import 'tailwindcss';`. `index.html`: `lang="sv"`, `<title>Swolemate</title>`, viewport with `viewport-fit=cover`.
- [ ] **Step 4:** `.env.example` with `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`; typed in `src/env.d.ts`.
- [ ] **Step 5:** `src/lib/smoke.test.ts` with `expect(1 + 1).toBe(2)`; run `npm run lint && npm test && npm run build`. Expected: all pass.
- [ ] **Step 6:** Commit `Scaffold Vite React app with Tailwind, oxlint and vitest`.

### Task 2: Theme and fonts

**Files:**
- Create: `src/lib/theme.ts`, `src/lib/theme.test.ts`, `src/hooks/useTheme.ts`, `public/fonts/*.woff2`
- Modify: `src/index.css`, `index.html`
- Delete: `src/lib/smoke.test.ts`

**Interfaces:**
- Produces:
  - `type ThemeChoice = 'light' | 'dark' | 'system'`
  - `resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'light' | 'dark'`
  - `applyTheme(resolved: 'light' | 'dark'): void` – sets `document.documentElement.dataset.theme` and `<meta name="theme-color">` (bg color).
  - `readStoredTheme(): ThemeChoice` / `storeTheme(choice: ThemeChoice): void` – localStorage key `swolemate.theme`, default `'system'`; lets the right theme paint before Firestore answers.
  - `useTheme(choice: ThemeChoice): void` – applies it and follows `matchMedia('(prefers-color-scheme: dark)')` changes while `choice === 'system'`.
  - Tailwind tokens: `bg-bg`, `bg-surface`, `text-ink`, `text-muted`, `border-line`, `bg-hero`, `text-link`, `bg-plate-red|blue|yellow|green`, `font-sans` (Barlow), `font-display` (Barlow Condensed).

- [ ] **Step 1: Failing tests** in `theme.test.ts`:
```ts
expect(resolveTheme('light', true)).toBe('light')
expect(resolveTheme('dark', false)).toBe('dark')
expect(resolveTheme('system', true)).toBe('dark')
expect(resolveTheme('system', false)).toBe('light')
// readStoredTheme with a garbage stored value ('blue') returns 'system'
```
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Implement `theme.ts` and `useTheme.ts`. In `index.css`: `:root` holds the light variables, `:root[data-theme='dark']` the dark ones (values in Global Constraints), `@theme` maps tokens to `var(--…)`. Download Barlow 400/500/600 and Barlow Condensed 700/800 (latin + latin-ext woff2, OFL) into `public/fonts` with `@font-face` like Födelsedagskollen. A small inline script in `index.html` applies the stored theme before React loads, to avoid a light flash in dark mode.
- [ ] **Step 4:** `npm test` → PASS; `npm run lint && npm run build` pass.
- [ ] **Step 5:** Commit `Add light/dark theme tokens and self-hosted Barlow fonts`.

### Task 3: Firebase and Google sign-in

**Files:**
- Create: `src/lib/firebase.ts`, `src/lib/auth.ts`, `src/lib/auth.test.ts`, `src/hooks/useAuth.ts`, `src/components/LoginScreen.tsx`, `vercel.json`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces:
  - `auth`, `db` from `firebase.ts` (same as Födelsedagskollen: `authDomain` = `window.location.host` in production, `persistentLocalCache()`).
  - `signInWithGoogle(): Promise<void>` (redirect, `prompt: 'select_account'`), `finishRedirectSignIn(): Promise<string | null>`, `signOut(): Promise<void>`, `errorMessage(error: unknown): string`.
  - `type AuthState = { status: 'loading' } | { status: 'signedOut'; error: string | null } | { status: 'signedIn'; user: User }`; `useAuth(): AuthState`.
  - `vercel.json` rewrites `/__/auth/:path*` to `https://<firebase-project-id>.firebaseapp.com/__/auth/:path*` (project id filled in once the Firebase project exists).

- [ ] **Step 1: Failing tests** in `auth.test.ts` (construct `new FirebaseError(code, '')`):
```ts
expect(errorMessage(new FirebaseError('auth/network-request-failed', ''))).toBe('Ingen anslutning. Försök igen när du har nät.')
expect(errorMessage(new FirebaseError('auth/redirect-cancelled-by-user', ''))).toBe('Inloggningen avbröts.')
expect(errorMessage(new FirebaseError('auth/too-many-requests', ''))).toBe('För många försök. Vänta en stund och försök igen.')
expect(errorMessage(new FirebaseError('auth/whatever', ''))).toBe('Inloggningen misslyckades. Försök igen.')
expect(errorMessage(new Error('x'))).toBe('Något gick fel. Försök igen.')
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. `LoginScreen` follows the mockup: barbell graphic built from plate-colored divs (aria-hidden), heading "Swolemate", text "Träning och kost på samma ställe, för dig och gymgänget.", button "Fortsätt med Google" (Google logo SVG as in Födelsedagskollen, disabled while redirecting), footnote "Dina pass och måltider sparas på ditt konto och syns bara för dig.", error text above the button when set. `App` renders a centered loader for `loading`, `LoginScreen` for `signedOut`, a placeholder for `signedIn` (replaced in Task 5).
- [ ] **Step 4:** `npm test && npm run lint && npm run build` → pass.
- [ ] **Step 5:** Commit `Add Firebase setup and Google sign-in`.

### Task 4: Profile data and Firestore rules

**Files:**
- Create: `src/lib/profile.ts`, `src/lib/profile.test.ts`, `src/hooks/useProfile.ts`, `firestore.rules`

**Interfaces:**
- Consumes: `db` (Task 3), `ThemeChoice` (Task 2).
- Produces:
```ts
type Targets = { trainingKcal: number; restKcal: number; protein: number; carbs: number; fat: number }
type Profile = { theme: ThemeChoice; goalWeightKg: number | null; proteinOnly: boolean; targets: Targets }
const DEFAULT_PROFILE: Profile // theme 'system', goalWeightKg null, proteinOnly false,
                               // targets { trainingKcal: 2500, restKcal: 2200, protein: 150, carbs: 250, fat: 70 }
const LIMITS = { kcal: [800, 6000], protein: [0, 400], carbs: [0, 800], fat: [0, 300], weight: [30, 300] } as const
parseProfile(data: unknown): Profile        // per-field fallback to DEFAULT_PROFILE
parseGoalInput(text: string, [min, max]: readonly [number, number]): number | null // null = reject input
profileDoc(uid: string): DocumentReference   // doc(db, 'users', uid)
saveProfile(uid: string, patch: Partial<Profile>): Promise<void> // setDoc merge; targets merged per key
useProfile(uid: string): Profile             // onSnapshot; DEFAULT_PROFILE until first snapshot (cache answers offline)
```

- [ ] **Step 1: Failing tests** in `profile.test.ts`:
```ts
expect(parseProfile(undefined)).toEqual(DEFAULT_PROFILE)
expect(parseProfile({ theme: 'dark' }).theme).toBe('dark')
expect(parseProfile({ theme: 'blue' }).theme).toBe('system')
expect(parseProfile({ targets: { protein: 180 } }).targets).toEqual({ ...DEFAULT_PROFILE.targets, protein: 180 })
expect(parseProfile({ targets: { protein: '180' } }).targets.protein).toBe(150)
expect(parseProfile({ targets: { trainingKcal: 99999 } }).targets.trainingKcal).toBe(2500)
expect(parseProfile({ goalWeightKg: 82.5 }).goalWeightKg).toBe(82.5)
expect(parseProfile({ proteinOnly: 'yes' }).proteinOnly).toBe(false)
expect(parseGoalInput('82,5', LIMITS.weight)).toBe(82.5)
expect(parseGoalInput(' 180 ', LIMITS.protein)).toBe(180)
expect(parseGoalInput('', LIMITS.protein)).toBeNull()
expect(parseGoalInput('abc', LIMITS.protein)).toBeNull()
expect(parseGoalInput('-5', LIMITS.protein)).toBeNull()
expect(parseGoalInput('99999', LIMITS.kcal)).toBeNull()
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. Out-of-range stored values fall back to the default (same limits as input).
- [ ] **Step 4:** `firestore.rules`: `match /users/{uid}/{document=**} { allow read, write: if request.auth != null && request.auth.uid == uid; }`, everything else denied; header comment says to paste it into Firebase console → Firestore → Rules (as in Födelsedagskollen).
- [ ] **Step 5:** `npm test && npm run lint && npm run build` → pass.
- [ ] **Step 6:** Commit `Add user profile model, Firestore sync and security rules`.

### Task 5: App shell and bottom navigation

**Files:**
- Create: `src/components/BottomNav.tsx`, `src/components/icons.tsx`, `src/components/PlaceholderScreen.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `useAuth`, `useProfile`, `useTheme`, `storeTheme`.
- Produces: `type Tab = 'traning' | 'kost' | 'oversikt' | 'profil'`; `BottomNav({ tab, onTabChange }: { tab: Tab; onTabChange: (tab: Tab) => void })`; icons `DumbbellIcon`, `ForkIcon`, `ChartIcon`, `PersonIcon` (stroke SVGs from the mockup, `aria-hidden`).

- [ ] **Step 1:** `BottomNav`: fixed bottom, `bg-surface border-t border-line`, four equal columns, label under icon, active = `text-link font-semibold`, others `text-muted`, `aria-current="page"` on active, padding-bottom `env(safe-area-inset-bottom)`.
- [ ] **Step 2:** `App` when signed in: `useProfile(user.uid)`, `useTheme(profile.theme)`, and `storeTheme(profile.theme)` when it changes; tab state starts at `'traning'`. Träning/Kost/Översikt render `PlaceholderScreen` with the tab's heading (font-display 44 px) and one line: Träning "Här startar och loggar du dina pass.", Kost "Här loggar du det du äter.", Översikt "Här ser du veckan: vikt, kalorier och träning." – each followed by "Kommer i nästa version."
- [ ] **Step 3:** `npm run lint && npm run build` → pass; `npm run dev`, sign in, switch tabs.
- [ ] **Step 4:** Commit `Add app shell with bottom navigation`.

### Task 6: Profile screen

**Files:**
- Create: `src/components/ProfileScreen.tsx`, `src/components/GoalRow.tsx`, `src/components/ThemePicker.tsx`

**Interfaces:**
- Consumes: `Profile`, `LIMITS`, `parseGoalInput`, `saveProfile`, `signOut`, `ThemeChoice`.
- Produces: `ProfileScreen({ user, profile }: { user: User; profile: Profile })`; `GoalRow({ label, unit, value, limits, onSave }: { label: string; unit: string; value: number | null; limits: readonly [number, number]; onSave: (v: number) => void })`; `ThemePicker({ value, onChange }: { value: ThemeChoice; onChange: (v: ThemeChoice) => void })`.

- [ ] **Step 1:** Layout per mockup "Profil": heading; identity card (Google photo if `user.photoURL`, else blue plate ring; `user.displayName`; "Inloggad med Google"); section "Mina mål" with GoalRows Målvikt (kg, `LIMITS.weight`), Kalorier, träningsdag (kcal), Kalorier, vilodag (kcal), Protein per dag (g), Kolhydrater per dag (g), Fett per dag (g), then a `role="switch"` row "Räkna bara protein"; section "Utseende" with ThemePicker (Ljust / Mörkt / Som telefonen, `aria-pressed`); "Logga ut" (red text button).
- [ ] **Step 2:** `GoalRow` is a labelled `<input inputMode="decimal">`; on blur/Enter runs `parseGoalInput`: valid → `onSave`, null → revert the text to the saved value and show "Mellan {min} och {max} {unit}" under the row until the next edit. Empty Målvikt saves `null` (no goal).
- [ ] **Step 3:** Theme change calls `saveProfile(uid, { theme })` and `storeTheme` at once so it switches instantly, also offline.
- [ ] **Step 4:** `npm test && npm run lint && npm run build` → pass; in dev: edit each goal, try `abc`/`-5`/`99999`, switch theme, reload and see values stay.
- [ ] **Step 5:** Commit `Add profile screen with goals and theme picker`.

### Task 7: PWA, deploy and phone check

**Files:**
- Create: `public/logo.svg` (plate-ring mark), `pwa-assets.config.ts`, generated icons in `public/`
- Modify: `vite.config.ts`, `package.json` (script `generate-icons`)

- [ ] **Step 1:** `VitePWA({ registerType: 'autoUpdate', workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallbackDenylist: [/^\/__\//] }, manifest: { name: 'Swolemate', short_name: 'Swolemate', description: 'Träning och kost för dig och gymgänget', lang: 'sv', start_url: '/', display: 'standalone', orientation: 'portrait', background_color: '#F1F2EE', theme_color: '#F1F2EE', icons: [192, 512, maskable 512] } })`. The denylist keeps the service worker from answering Firebase's `/__/auth` pages.
- [ ] **Step 2:** `npm run generate-icons`, `npm run build` → `dist/sw.js` and `dist/manifest.webmanifest` exist.
- [ ] **Step 3 (owner, manual):** Create Firebase project "swolemate" (Spark, no card) → enable Google sign-in → create Firestore → paste `firestore.rules` → add web app, copy config to `.env.local` and Vercel env vars → add the Vercel domain to Auth's authorized domains → put the project id in `vercel.json`. Create Vercel project from the GitHub repo.
  Also add `https://<vercel-domain>/__/auth/handler` to the OAuth web client's Authorized redirect URIs in Google Cloud console (see README "Deploy"), or Google shows `redirect_uri_mismatch`.
- [ ] **Step 4 (owner, manual, real iPhone + Android if available):** install to home screen; sign in from the installed app; set goals and dark theme; airplane mode → close and reopen the app → profile and theme still there (Review Focus 1); switch phone to dark with theme "Som telefonen" → app follows (Review Focus 4).
- [ ] **Step 5:** Commit `Add PWA manifest, icons and service worker`.
