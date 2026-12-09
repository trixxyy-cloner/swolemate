import type { TextKey } from '../lib/i18n.ts'

/** [exercise id, sets, reps or seconds] */
type PlannedExercise = [string, number, number]

export type Program = {
  /** Part of the ids of the routines it makes, so it must never be changed once shipped. */
  id: string
  place: 'gym' | 'home'
  /** Also names the routines: "Maskiner A" and "Maskiner B". */
  name: TextKey
  description: TextKey
  restSeconds: number
  a: PlannedExercise[]
  b: PlannedExercise[]
}

// Full-body workouts taking turns, so that two a week already train every large muscle group twice.
export const PROGRAMS: Program[] = [
  {
    id: 'machines',
    place: 'gym',
    name: 'Maskiner',
    description: 'Lättast att börja med. Maskinerna styr rörelsen åt dig.',
    restSeconds: 90,
    a: [
      ['lib-benpress', 3, 10],
      ['lib-brostpress-i-maskin', 3, 10],
      ['lib-sittande-kabelrodd', 3, 10],
      ['lib-liggande-larcurl', 2, 12],
      ['lib-axelpress-i-maskin', 2, 10],
      ['lib-plankan', 3, 30],
    ],
    b: [
      ['lib-benpress', 3, 10],
      ['lib-latsdrag', 3, 10],
      ['lib-brostpress-i-maskin', 3, 10],
      ['lib-sittande-larcurl', 2, 12],
      ['lib-kabelcurl', 2, 12],
      ['lib-triceps-pushdown', 2, 12],
    ],
  },
  {
    id: 'free-weights',
    place: 'gym',
    name: 'Fria vikter',
    description: 'Skivstång och hantlar. Kräver mer teknik, så börja lätt.',
    restSeconds: 120,
    a: [
      ['lib-knaboj', 3, 8],
      ['lib-bankpress', 3, 8],
      ['lib-skivstangsrodd', 3, 8],
      ['lib-militarpress', 2, 8],
      ['lib-plankan', 3, 30],
    ],
    b: [
      ['lib-rumanska-marklyft', 3, 8],
      ['lib-lutande-hantelpress', 3, 10],
      ['lib-latsdrag', 3, 10],
      ['lib-utfall', 2, 10],
      ['lib-sidolyft', 2, 12],
    ],
  },
  {
    id: 'dumbbells',
    place: 'home',
    name: 'Hantlar',
    description: 'Allt du behöver är ett par hantlar, gärna med vikter du kan ändra.',
    restSeconds: 90,
    a: [
      ['lib-gobletboj', 3, 10],
      ['lib-armhavningar', 3, 8],
      ['lib-hantelrodd', 3, 10],
      ['lib-sittande-hantelpress', 2, 10],
      ['lib-plankan', 3, 30],
    ],
    b: [
      ['lib-rumanska-marklyft-med-hantlar', 3, 10],
      ['lib-hantelpress-pa-golvet', 3, 10],
      ['lib-hantelrodd', 3, 10],
      ['lib-utfall', 2, 10],
      ['lib-hantelcurl', 2, 12],
    ],
  },
  {
    id: 'bodyweight',
    place: 'home',
    name: 'Kroppsvikt',
    description: 'Ingen utrustning alls. Ryggen får lite mindre än i de andra programmen.',
    restSeconds: 60,
    a: [
      ['lib-knaboj-med-kroppsvikt', 3, 12],
      ['lib-armhavningar-pa-kna', 3, 8],
      ['lib-hoftlyft-pa-golvet', 3, 12],
      ['lib-superman', 3, 10],
      ['lib-plankan', 3, 30],
    ],
    b: [
      ['lib-utfall-med-kroppsvikt', 3, 10],
      ['lib-armhavningar-pa-kna', 3, 8],
      ['lib-hoftlyft-pa-golvet', 3, 12],
      ['lib-omvanda-snoanglar', 3, 10],
      ['lib-dead-bug', 3, 10],
    ],
  },
]
