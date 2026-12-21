# Free weights and cardio

Feedback from a user (12-21). Approved in chat 12-21. Two PRs, each based on main.

## 1. Free weights

**Why:** during a workout the weight only moves in steps of 2.5 kg, so 12 or 13 kg cannot be logged.

- The weight in the running workout is a field: tap it and type any weight.
- The step of − and + is chosen per exercise (0.5, 1, 2.5 or 5 kg) and remembered in the profile (`weightSteps`). Default 2.5.
- The "time for more weight" hint uses the same step.

**Approaches:** typing only (slow between sets), one step for the whole app (dumbbells and barbells differ),
typing plus a step per exercise (chosen).

## 2. Cardio

**Why:** log cardio quickly and see roughly how much energy it took.

- "Motion" on the training screen opens a list of activities. Lätt / Medel / Svår are shortcuts that fill in the values, which can then be changed.
- Treadmill and walking: speed and incline. Exercise bike: watts, if the bike shows them. The rest: standard value per level.
- Energy uses the latest logged body weight; without one the form asks for it.
- Shown as "≈", since bodies differ.

**Calculation**
- Walking, VO2 = 0.1 S + 1.8 S G + 3.5. Running, VO2 = 0.2 S + 0.9 S G + 3.5 (ACSM; S in m/min, G as a fraction).
- Cycling, VO2 = 10.8 W / kg + 7 (ACSM).
- Others: MET, where VO2 = 3.5 MET.
- kcal = VO2 × kg / 1000 × 5 × minutes.

**Decided by the user:** the energy is only shown. It never raises the food target, and cardio alone does not
make a training day, because the target is already higher on training days and would count the same work twice.

**Approaches:** cardio as exercises inside a workout (mixes with sets, volume and training days), or its own
collection `cardio` (chosen; the existing Firestore rules already cover it).

**Non-goals:** heart rate, Apple Health, GPS.
