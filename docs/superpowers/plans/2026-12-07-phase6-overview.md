# Swolemate Phase 6 – Overview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** The Översikt tab logs body weight (and optional measurements), shows the weight trend, and puts weight, food and training side by side per week, with streaks and a short summary.

**Architecture:** Pure, tested logic in `src/lib/body.ts` (weights, trend) and `src/lib/week.ts` (week numbers, totals, streaks). Everything but `bodyMetrics/{yyyy-mm-dd}` is derived from meals and workouts. Hand-written charts as in phase 3, no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-06-swolemate-design.md` (phase 6). Visuals: Översikt screen on the design canvas.

## Decisions

- Trend = mean of the weighings in the 7 days up to and including each weighing.
- Averages use logged days before today: an unlogged day is unknown, and today is not over yet.
- The running week is compared with the same weekdays of the week before, not with a whole week.
- The target is drawn per day, since training and rest days have different targets.
- A streak is not broken until the day (or week) is over.
- With "Räkna bara protein" the bars, the average and the table show protein instead of kcal.

## Review Focus

1. No data, one weighing, gaps of weeks: no crash, no invented values. → `trend`, `weightChange` tests.
2. Week numbers around New Year, and weeks with a daylight saving switch. → `weekNumber` tests.
3. Broken stored values. → `parseBodyDay` tests.
4. Monday morning: nothing to average or compare yet. → `weekStats` tests.

## Tasks

1. Logic with tests. 2. Storage, sheet, charts and screen. 3. Look at it in a browser, light and dark, with and without data. PR.
