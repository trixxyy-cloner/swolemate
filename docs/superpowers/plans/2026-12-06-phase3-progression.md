# Swolemate Phase 3 – Progression Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Per exercise the person sees personal records, estimated 1RM (Epley) and a graph over time; finished workouts flag new records; the workout screen suggests +2.5 kg when all planned reps were hit two sessions in a row.

**Architecture:** Everything is derived client-side from finished workouts (spec: computed, not stored) in a pure, tested `src/lib/progress.ts`. A hand-written SVG line chart (no chart library: no new dependency, one series) with tap/hover crosshair. A new `exercise` view in `TrainingTab` shows one exercise's progress; it is reached from the home screen, a workout's detail and the "Nytt personbästa" card.

**Tech Stack:** as phase 2. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-swolemate-design.md` (phase 3)

## Global Constraints

- Phase 1–2 constraints apply (tokens, Swedish UI, offline, no co-author lines).
- Epley: `e1RM = weight × (1 + reps / 30)`; 1 rep → the weight itself; shown rounded to 0.5 kg.
- Progression rule: the last two finished sessions of the exercise each hit every planned set at the planned reps with the same weight W → suggest W + 2.5 kg. Only for `kind: 'weight'`.
- Records count working sets only; a first-ever session is not a "new record".
- Chart: one series, `--color-chart` (light `#1f5fbf`, dark `#6699e6`, both validated against their surfaces), 2px line, ≥ 8px markers with 2px surface ring, hairline solid grid, tap/hover crosshair with tooltip, session list as the table view.

## Review Focus

1. **Exercise with one session or none:** no chart (text instead), records still shown, no crash. → `exerciseSessions` / `personalRecords` tests.
2. **Bodyweight and timed exercises:** no +2.5 kg suggestion, records use reps/seconds sensibly. → `progressionSuggestion` kind guard in caller; tests for weight 0.
3. **Suggestion vs. what was just logged:** once a set is logged, the steppers follow that set, not the suggestion. → `startingValues` test.
4. **Ties:** same heaviest weight with more reps counts as a record; equal is not a record. → `newRecords` tests.
5. **Chart with all-equal values** (flat line): no division by zero, y-range padded. → `chartScale` test.

---

### Task 1: Progress logic
**Files:** Create `src/lib/progress.ts`, `src/lib/progress.test.ts`; modify `src/lib/workout.ts` (`startingValues(e, last, kind, suggestion: number | null = null)`), `src/lib/workout.test.ts`
**Produces:** `estimatedOneRepMax(weight, reps)`, `roundHalf(n)`, `type ExerciseSession = { workoutId; date; sets: LoggedSet[]; best: { weight; reps; e1rm } }`, `exerciseSessions(workouts, exerciseId)` (oldest first), `personalRecords(sessions) → { heaviest: { weight; reps; date } | null; bestE1rm: { value; weight; reps; date } | null }`, `newRecords(workouts, workout) → { exerciseId; weight; reps }[]`, `progressionSuggestion(workouts, exerciseId, excludeId) → number | null`, `loggedExercises(workouts) → { exerciseId; lastDate }[]` (most recent first), `chartScale(values) → { min; max }` (padded, never min === max).
- [ ] Tests first (Review Focus 1–5), watch fail, implement, pass. Commit `Add progression logic: records, Epley 1RM and weight suggestions`.

### Task 2: Chart and exercise progress screen
**Files:** Create `src/components/training/LineChart.tsx`, `ExerciseProgress.tsx`; modify `src/index.css` (`--color-chart`)
- Progress screen: back, name, two tiles ("Tyngsta lyft" `85 kg × 5`, "Beräknat 1RM" `98 kg`), chart "Beräknat 1RM per pass" (≥ 2 sessions), session list (date, sets, e1RM).
- [ ] Verify lint/test/build. Commit `Add exercise progress screen with 1RM chart`.

### Task 3: Wire it in
**Files:** Modify `TrainingTab.tsx` (view `exercise`), `TrainingHome.tsx` ("Nytt personbästa" card for the latest finished workout within 7 days; "Mina övningar" list, 8 most recent), `WorkoutDetail.tsx` (exercise rows open progress; "Personbästa" marker), `ActiveWorkout.tsx` (suggested weight + note "Alla reps två pass i rad. Dags för +2,5 kg.")
- [ ] Verify. Commit `Show records and progression across the training screens`.
