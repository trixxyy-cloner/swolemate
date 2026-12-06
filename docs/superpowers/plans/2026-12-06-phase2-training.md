# Swolemate Phase 2 – Training Logging Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the Träning tab a person builds their own schedules (templates) from a built-in exercise library, starts a workout from a template or empty, and logs sets (weight, reps, warm-up, optional RPE, supersets) with "last time" shown and a rest timer that starts by itself; finished workouts are listed and can be opened or deleted.

**Architecture:** Pure domain modules in `src/lib/` (library search, plates, workout and template operations, date labels, parsers) carry all logic and are unit-tested. Firestore access lives in one module (`trainingStore.ts`) and three live hooks. Screens are components switched by state inside a `TrainingTab` (no router, like `App`). A workout is one Firestore document rewritten whole on every change; writes are never awaited, so logging works offline.

**Tech Stack:** as phase 1 (React 19, Vite, TS strict, Tailwind v4 tokens, Firebase Firestore, vitest, oxlint). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-swolemate-design.md` (phase 2)
**Visual design:** https://claude.ai/artifact/4ocwBxJgwhRgFwKMoyDdcq, screens "Träning – start" (Main) and "Aktivt pass" (Pass): hero card for next workout, "Mina scheman" list, plate-loaded barbell, weight/reps steppers, set rows, rest bar with "Hoppa över", big CTA "Klart, set N".

## Global Constraints

- Everything from the phase 1 plan's Global Constraints still applies (0 kr, Swedish UI, English code, tokens not arbitrary values, touch targets ≥ 44 px, no co-author lines).
- Firestore paths: `users/{uid}/exercises/{id}`, `users/{uid}/templates/{id}`, `users/{uid}/workouts/{id}`. Existing rules already cover them.
- No composite indexes (they need deploy steps): queries use at most one `orderBy` on one field.
- Writes are fire-and-forget with `.catch(console.error)`, as in `ProfileScreen`.
- Weights in kg, shown with decimal comma. Weight step 2.5 kg, never below 0. Default rest 90 s.
- Every stored document is read through a parser that falls back per field (pattern: `parseProfile`).

## Review Focus

1. **Phone sleeps or app reloads mid-workout:** the active workout comes back from Firestore's cache, and the rest timer, being an end timestamp, shows the right time after sleep. → `remainingSeconds` tests (Task 2); active workout read from `useWorkouts` (Task 3).
2. **A template is edited or deleted while a workout from it runs:** the workout keeps its own copy of exercises and planned sets. → `startWorkout` copy test (Task 2).
3. **Unknown exercise id** (own exercise deleted, library entry renamed): screens show "Okänd övning", never crash. → `findExercise` test (Task 1).
4. **Weight that can't be loaded with plates** (e.g. 21 kg, below the bar): plates show what fits and say what is left over; weight never goes negative. → `platesPerSide` tests (Task 2).
5. **Superset order:** after a set of A comes B without rest; after B the rest timer starts and A is next; when one exercise runs out of planned sets the other continues alone. → `afterSet` tests (Task 2).

---

### Task 1: Exercise library

**Files:**
- Create: `src/data/exercises.ts`, `src/lib/exercises.ts`, `src/lib/exercises.test.ts`

**Interfaces:**
- Produces:
  - `type Muscle = 'Bröst' | 'Rygg' | 'Axlar' | 'Ben' | 'Biceps' | 'Triceps' | 'Mage' | 'Kondition'`, `MUSCLES: Muscle[]` in that order.
  - `type Equipment = 'Skivstång' | 'Hantlar' | 'Kabel' | 'Maskin' | 'Kroppsvikt' | 'Kettlebell' | 'Övrigt'`, `EQUIPMENT`.
  - `type ExerciseKind = 'weight' | 'bodyweight' | 'time'`
  - `type Exercise = { id: string; name: string; muscle: Muscle; equipment: Equipment; kind: ExerciseKind; custom: boolean }`
  - `LIBRARY: Exercise[]` (≥ 80 entries, ids `lib-<slug>`, Swedish names, `custom: false`).
  - `searchExercises(list: Exercise[], query: string, muscle: Muscle | null): Exercise[]` — case-insensitive substring on name, filtered by muscle, sorted by name with `localeCompare('sv')`.
  - `findExercise(list: Exercise[], id: string): Exercise` — unknown id returns `{ id, name: 'Okänd övning', muscle: 'Kondition', equipment: 'Övrigt', kind: 'weight', custom: false }`.
  - `parseCustomExercise(id: string, data: unknown): Exercise | null` — null when name is missing/empty; bad muscle/equipment/kind fall back to `'Kondition'`/`'Övrigt'`/`'weight'`; `custom: true`.
  - `kindForEquipment(equipment: Equipment): ExerciseKind` — `'Kroppsvikt'` → `'bodyweight'`, else `'weight'`.

- [ ] Tests first: search by "bänk" finds "Bänkpress"; muscle filter; Swedish sort (Å/Ä/Ö after Z); library ids unique; `findExercise` unknown; `parseCustomExercise` fallbacks and null. Watch fail, implement, pass. Commit `Add built-in exercise library and search`.

### Task 2: Workout and template logic

**Files:**
- Create: `src/lib/plates.ts`, `src/lib/workout.ts`, `src/lib/templates.ts`, `src/lib/dates.ts` and a `.test.ts` beside each

**Interfaces:**
- `plates.ts`: `PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]`, `BAR_KG = 20`, `platesPerSide(total: number, bar = BAR_KG): { plates: number[]; leftover: number }` (greedy; total ≤ bar → empty, leftover 0; leftover = what could not be loaded, total over both sides).
- `workout.ts`:
  - `type LoggedSet = { weight: number; reps: number; rpe: number | null; warmup: boolean }`
  - `type WorkoutExercise = { exerciseId: string; plannedSets: number; plannedReps: number; supersetGroup: number | null; sets: LoggedSet[] }`
  - `type Workout = { id: string; name: string; templateId: string | null; startedAt: number; finishedAt: number | null; restSeconds: number; exercises: WorkoutExercise[] }`
  - `parseWorkout(id: string, data: unknown): Workout | null` (null without numeric `startedAt`; bad sets dropped one by one).
  - `startWorkout(id: string, template: Template | null, now: number): Workout` (empty → name "Eget pass", 90 s; template exercises deep-copied).
  - `addExercise(w, exerciseId): Workout` (3 × 10, no group); `removeExercise(w, index)`; `logSet(w, index, set): Workout`; `removeLastSet(w, index)`; `setRpe(w, index, rpe | null)` (on last set); `toggleSupersetWithNext(w, index)`.
  - `workingSets(e): LoggedSet[]` (non-warm-up).
  - `afterSet(w, index): { next: number; rest: boolean }` — superset rules from Review Focus 5; outside supersets `next = index`, rest true.
  - `lastTime(workouts: Workout[], exerciseId: string, excludeId: string): LoggedSet[] | null` — working sets from the latest finished workout (by `startedAt`) containing the exercise with ≥ 1 working set.
  - `startingValues(e, last: LoggedSet[] | null): { weight: number; reps: number }` — first last-time working set, else 20 kg (0 for bodyweight is decided by caller) and planned reps.
  - `formatKg(n: number): string` (decimal comma, no trailing `,0`); `formatSets(sets: LoggedSet[]): string` → `"67,5 kg × 8, 8, 7"` (same weight grouped; mixed weights → `"60 kg × 8, 62,5 kg × 6"`).
  - `restRemaining(endsAt: number, now: number): number` (whole seconds, ≥ 0); `formatClock(seconds): string` → `"1:05"`.
  - `workoutVolume(w): number` (Σ weight × reps of working sets), `workoutSetCount(w)`.
- `templates.ts`:
  - `type TemplateExercise = { exerciseId: string; sets: number; reps: number; supersetGroup: number | null }`
  - `type Template = { id: string; name: string; restSeconds: number; exercises: TemplateExercise[]; createdAt: number }`
  - `parseTemplate(id, data): Template | null`; `newTemplate(id, now)` (name "Nytt schema", 90 s, no exercises); `copyTemplate(t, id, now)` (name + " (kopia)"); `moveExercise(t, from, to)`; `updateExercise(t, index, patch)`; `removeTemplateExercise(t, index)`; `addTemplateExercise(t, exerciseId)` (3 × 10); `toggleTemplateSuperset(t, index)` (groups index with index+1; toggling off ungroups).
  - `lastDone(workouts, templateId): number | null`; `nextTemplate(templates, workouts): Template | null` — never-done first in `createdAt` order, else the least recently done.
  - Limits: sets 1–10, reps 1–100, rest 0–600 s in 15 s steps.
- `dates.ts`: `relativeDay(then: number, now: number): string` → `"idag"`, `"igår"`, weekday `"i torsdags"` within 6 days, else `"för N veckor sedan"` / `"6 dec"`; `weekStart(now): number` (Monday 00:00 local); `workoutsThisWeek(workouts, now): number`.

- [ ] Tests first for every function above, including Review Focus 1, 2, 4, 5. Watch fail, implement, pass. Commit `Add workout, template, plate and date logic`.

### Task 3: Firestore store and hooks

**Files:**
- Create: `src/lib/trainingStore.ts`, `src/hooks/useCollection.ts`, `src/hooks/useTraining.ts`

**Interfaces:**
- `trainingStore.ts`: `newId(uid, kind)`, `saveTemplate(uid, t)`, `deleteTemplate(uid, id)`, `saveWorkout(uid, w)`, `deleteWorkout(uid, id)`, `saveCustomExercise(uid, e)` — all fire-and-forget (return void, log errors). Stored docs omit `id`.
- `useCollection<T>(uid, name, parse, order?)`: live list via `onSnapshot`, `{ items: T[]; loading: boolean }`.
- `useTraining(uid)`: `{ templates, workouts (finished, newest first), active: Workout | null, exercises: Exercise[] (LIBRARY + custom), loading }`.
- [ ] `npm run lint && npm test && npm run build`. Commit `Add Firestore store and live training hooks`.

### Task 4: Exercise picker

**Files:** Create `src/components/training/ExercisePicker.tsx`, `src/components/training/CustomExerciseForm.tsx`, `src/components/training/ui.tsx` (shared `Stepper`, `ScreenHeader`, `Sheet`, `PrimaryButton`)

- Full-screen overlay: search field (autofocus), muscle chips (Alla + MUSCLES), list (name + "muskel, utrustning"), "Skapa egen övning" opens the form (name, muscle, equipment; kind from `kindForEquipment`). `onPick(exerciseId)`.
- [ ] Verify lint/test/build. Commit `Add exercise picker with custom exercises`.

### Task 5: Training home and template editor

**Files:** Create `src/components/training/TrainingTab.tsx`, `TrainingHome.tsx`, `TemplateEditor.tsx`; modify `src/App.tsx`, `src/components/icons.tsx` (needed icons only)

- Home (design Main): date + "Träning", "N pass den här veckan", active workout banner "Fortsätt passet" when `active`, hero "Nästa pass" (`nextTemplate`) with exercise names and "Starta pass", "Mina scheman" rows (name, "N övningar, senast i torsdags") with "Nytt schema", "Starta tomt pass", "Senaste passen" list (Task 7).
- Editor: name, rest stepper, exercise rows (sets/reps steppers, up/down, remove, "Superset med nästa"), "Lägg till övning" (picker), "Kopiera", "Ta bort" (confirm), "Starta pass". Saves on each change.
- Starting a workout when one is active asks to continue it instead.
- [ ] Verify. Commit `Add training home and template editor`.

### Task 6: Active workout

**Files:** Create `src/components/training/ActiveWorkout.tsx`, `PlateBar.tsx`, `RestTimer.tsx`, `useRestTimer` inside `RestTimer.tsx` or `src/hooks/useRestTimer.ts`

- Design Pass: header "Avsluta", "{name}, {min} min", "{i} av {n}"; exercise name; "Förra gången: …" (`formatSets(lastTime)`); `PlateBar` for Skivstång; steppers (weight hidden for `time`/shows "Extra vikt" for bodyweight; `time` logs seconds in `reps` with label "Sekunder"); "Uppvärmning" toggle; set rows (planned rows dimmed); RPE chips 6–10 for the last set; "Ångra senaste set"; CTA "Klart, set N" → `logSet` + `afterSet`; rest bar with "Hoppa över" (end timestamp; `navigator.vibrate?.(200)` when done); prev/next and an exercise list sheet ("Lägg till övning", remove, superset toggle).
- "Avsluta": no sets → delete; else confirm sheet "Spara passet" / "Släng passet" / "Fortsätt".
- Bottom nav hidden during a workout.
- [ ] Verify. Commit `Add active workout logging with rest timer`.

### Task 7: History and wrap-up

**Files:** Create `src/components/training/WorkoutDetail.tsx`; modify `TrainingHome.tsx`, `README.md`

- "Senaste passen": up to 10 rows (name, relative day, sets, volume); detail lists exercises with sets (warm-up marked "U", RPE shown); "Ta bort passet" with confirm.
- [ ] `npm run lint && npm test && npm run build`. Commit `Add workout history`.
