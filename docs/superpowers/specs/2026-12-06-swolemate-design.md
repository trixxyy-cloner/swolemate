# Swolemate – design

Date: 2026-12-06
Status: draft, waiting for approval

## Intent

A mobile-first training app for logging workouts (exercises, sets, reps, weights) and diet (calories, macros) in one place, and seeing how they relate over time. It must cost 0 kr to run and be used on the phone, including in gyms with poor coverage.

Who it is for: the owner and their friends. Everyone signs in with their own account and sees only their own data.

## Goals

- Logging a set in the gym is fast: few taps, big touch targets, works offline.
- Data never disappears: synced to the cloud, survives phone switch.
- Training and diet in one app, with a weekly view that connects them.
- Nobody should have to type in exercises or foods by hand: the built-in libraries cover normal use, and branded products come from barcode scanning. Adding custom items is possible but never required.
- 0 kr running cost, forever.

## Non-goals

- Native App Store / Google Play app (Apple fee breaks the 0 kr rule; a PWA on the home screen does the job).
- Social features (feeds, followers, sharing workouts).
- Coaching / AI-generated programs.
- Wearable/Health app integrations.

## Anti-goals (failure even if it works)

- Logging a set takes longer than writing it in a notes app.
- The app needs coverage to log anything.
- Any setup that can create a bill (Firebase must stay on the Spark plan, no card attached).

## Constraints

- Stack follows the owner's existing projects (Födelsedagskollen): React 19 + Vite + TypeScript (strict) + Tailwind v4, `vite-plugin-pwa`, Firebase JS SDK, oxlint, vitest, npm. Hosted on Vercel (free, autodeploy from `main`).
- Firebase Spark plan only: Auth + Firestore. No Cloud Functions (require Blaze).
- Swedish UI. Code, comments, commits in English.
- Workflow: one PR per phase, owner merges on GitHub.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | React + Vite + Tailwind + Firebase, PWA on Vercel | Same stack as Födelsedagskollen; full design control, good portfolio piece. We build mobile UI patterns (bottom nav, big buttons) ourselves. |
| B | Same, with Framework7 UI | Native look out of the box (owner knows it from Krogkollen), but less design freedom and awkward with Tailwind. |
| Dropped | Native app via Capacitor / stores | Apple developer fee (~1 000 kr/yr) breaks the 0 kr rule. |
| Dropped | Local-only (IndexedDB, no backend) | iOS may evict data; no phone-switch safety. Owner chose sync from day 1. |

Owner picked **A**.

## Decided by the owner

- Cloud sync with accounts from the start (Firebase Auth + Firestore).
- Everything below is in scope, built in phases.
- Runs on the phone.

## Architecture

- **Auth:** Google sign-in (fastest on mobile). Email/password can be added later.
- **Data:** Firestore with offline persistence (`persistentLocalCache`), so writes work without coverage and sync later.
- **Security rules:** everything lives under `users/{uid}/…`; a user can only read/write their own subtree.
- **Food data:**
  - Livsmedelsverket's food database (open data, for items without barcodes) converted at build time to a static JSON file shipped with the app and searched client-side. No server.
  - Barcode lookup against the Open Food Facts public API; the result is saved into the user's own foods so it works offline next time.
  - Food entry is scan-first: scanning is the main way to add packaged food, and every scanned item is saved to the user's "Mina livsmedel" for one-tap reuse. Livsmedelsverket search exists only for items without barcodes (fruit, loose weight, deli meat). No Open Food Facts name search.
  - Both sources require attribution (Livsmedelsverket open data, Open Food Facts ODbL): show it on the Profile/About screen. Livsmedelsverket (CC BY 4.0): name the source and database version. Open Food Facts (ODbL): name the source with a link to openfoodfacts.org. OFF also asks API clients to send a User-Agent identifying the app; use the GitHub repo URL as contact, not an email. Browsers may not allow setting User-Agent; check OFF's current docs for web apps. Verify exact wording against both sources when implementing.
- **Sign-in in installed PWA:** Google popup/redirect can misbehave in iOS standalone mode; reuse whatever Födelsedagskollen does if it works there, and test on a real iPhone in phase 1.
- **Barcode scanning:** browser camera. `BarcodeDetector` where supported, otherwise a JS fallback library (choice left to builder; must be free).

### Data model (Firestore, all under `users/{uid}`)

- `profile` (doc): name, theme (light / dark / follow phone), body weight goal, daily targets (kcal, protein, carbs, fat), separate targets for training vs rest days, units (kg).
- Exercise library: a comprehensive built-in list shipped with the app (Swedish names, grouped by muscle group and equipment, type weights / bodyweight / time) covering normal gym training. `exercises/{id}` holds only the user's optional own additions.
- `templates/{id}`: name (e.g. "Push"), ordered list of exercises with planned sets/reps, rest time.
- `workouts/{id}`: date, template ref (optional), started/finished, list of exercises each with sets `{ weight, reps, rpe?, isWarmup, supersetGroup? }`.
- `foods/{id}`: user's own/saved foods (from barcode or custom), nutrients per 100 g.
- `recipes/{id}`: name, ingredients (food ref + grams), portions.
- `meals/{date}`: entries `{ foodRef | recipeRef, grams/portions, mealType }`.
- `bodyMetrics/{date}`: weight, optional measurements (waist, arm, …).

Derived values (PRs, estimated 1RM, weekly volume, streaks) are computed client-side from workouts, not stored. *(Builder's call whether to cache.)*

## Phases (one PR each)

Templates and schedules are fully user-built and editable (create, edit, copy, delete) from the built-in exercise library.

1. **Foundation:** project setup, Google sign-in, Firestore + rules + offline cache, installable PWA, bottom navigation (Träning / Kost / Översikt / Profil), light + dark theme (setting on Profil, default follows phone), Profil page (goals, theme, my content, sources, sign out).
2. **Training logging:** exercise library, templates, start workout from template or empty, log sets with "last time" shown per exercise, rest timer that starts automatically after a set, warm-up sets, supersets, optional RPE.
3. **Progression:** PRs per exercise, estimated 1RM (Epley), graphs over time, progression suggestion (+2.5 kg when all planned reps were hit two sessions in a row).
4. **Diet:** Livsmedelsverket search, favourites, "same as yesterday", custom foods, recipes with portions, daily targets (kcal + macros), protein-only mode.
5. **Barcode:** camera scan → Open Food Facts → save as own food.
6. **Connection:** body weight logging with trend line (moving average), weekly view combining weight, calories and training volume, streaks and a weekly summary.

## Left to the builder

- Chart library (free, small), barcode fallback library, exact UI layout within the mobile-first rules above.
- How the Livsmedelsverket file is fetched and trimmed (fields needed: name, kcal, protein, carbs, fat per 100 g).

## Open questions

- None. App name decided: Swolemate.
