import type { Equipment, Exercise, ExerciseKind, Muscle } from '../lib/exercises.ts'
import type { Language } from '../lib/i18n.ts'

// [Swedish name, English name, muscle, equipment, kind?]. Ids are derived from the Swedish names, so those
// must never be changed once shipped: logged workouts point at the id.
type Entry = [string, string, Muscle, Equipment, ExerciseKind?]

const ENTRIES: Entry[] = [
  // Bröst
  ['Bänkpress', 'Bench press', 'Bröst', 'Skivstång'],
  ['Lutande bänkpress', 'Incline bench press', 'Bröst', 'Skivstång'],
  ['Nedåtlutande bänkpress', 'Decline bench press', 'Bröst', 'Skivstång'],
  ['Hantelpress', 'Dumbbell press', 'Bröst', 'Hantlar'],
  ['Lutande hantelpress', 'Incline dumbbell press', 'Bröst', 'Hantlar'],
  ['Hantelflyes', 'Dumbbell flyes', 'Bröst', 'Hantlar'],
  ['Kabelflyes', 'Cable flyes', 'Bröst', 'Kabel'],
  ['Bröstpress i maskin', 'Machine chest press', 'Bröst', 'Maskin'],
  ['Pec deck', 'Pec deck', 'Bröst', 'Maskin'],
  ['Armhävningar', 'Push-ups', 'Bröst', 'Kroppsvikt', 'bodyweight'],
  ['Armhävningar på knä', 'Knee push-ups', 'Bröst', 'Kroppsvikt', 'bodyweight'],
  ['Hantelpress på golvet', 'Dumbbell floor press', 'Bröst', 'Hantlar'],
  ['Dips', 'Dips', 'Bröst', 'Kroppsvikt', 'bodyweight'],
  // Rygg
  ['Marklyft', 'Deadlift', 'Rygg', 'Skivstång'],
  ['Skivstångsrodd', 'Barbell row', 'Rygg', 'Skivstång'],
  ['Pendlayrodd', 'Pendlay row', 'Rygg', 'Skivstång'],
  ['T-bar-rodd', 'T-bar row', 'Rygg', 'Skivstång'],
  ['Hantelrodd', 'Dumbbell row', 'Rygg', 'Hantlar'],
  ['Chins', 'Chin-ups', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Pull-ups', 'Pull-ups', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Latsdrag', 'Lat pulldown', 'Rygg', 'Kabel'],
  ['Latsdrag med smalt grepp', 'Close-grip lat pulldown', 'Rygg', 'Kabel'],
  ['Sittande kabelrodd', 'Seated cable row', 'Rygg', 'Kabel'],
  ['Raka armar-pulldown', 'Straight-arm pulldown', 'Rygg', 'Kabel'],
  ['Rodd i maskin', 'Machine row', 'Rygg', 'Maskin'],
  ['Ryggresningar', 'Back extensions', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Superman', 'Superman', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Omvända snöänglar', 'Reverse snow angels', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Good mornings', 'Good mornings', 'Rygg', 'Skivstång'],
  ['Shrugs', 'Shrugs', 'Rygg', 'Hantlar'],
  ['Skivstångsshrugs', 'Barbell shrugs', 'Rygg', 'Skivstång'],
  // Axlar
  ['Militärpress', 'Overhead press', 'Axlar', 'Skivstång'],
  ['Push press', 'Push press', 'Axlar', 'Skivstång'],
  ['Sittande hantelpress', 'Seated dumbbell press', 'Axlar', 'Hantlar'],
  ['Arnoldpress', 'Arnold press', 'Axlar', 'Hantlar'],
  ['Sidolyft', 'Lateral raises', 'Axlar', 'Hantlar'],
  ['Sidolyft i kabel', 'Cable lateral raises', 'Axlar', 'Kabel'],
  ['Framåtlyft', 'Front raises', 'Axlar', 'Hantlar'],
  ['Omvända flyes', 'Reverse flyes', 'Axlar', 'Hantlar'],
  ['Facepulls', 'Face pulls', 'Axlar', 'Kabel'],
  ['Axelpress i maskin', 'Machine shoulder press', 'Axlar', 'Maskin'],
  ['Upprätt rodd', 'Upright row', 'Axlar', 'Skivstång'],
  // Ben
  ['Knäböj', 'Squat', 'Ben', 'Skivstång'],
  ['Frontböj', 'Front squat', 'Ben', 'Skivstång'],
  ['Rumänska marklyft', 'Romanian deadlift', 'Ben', 'Skivstång'],
  ['Raka marklyft', 'Stiff-leg deadlift', 'Ben', 'Skivstång'],
  ['Höftlyft', 'Hip thrust', 'Ben', 'Skivstång'],
  ['Utfall', 'Lunges', 'Ben', 'Hantlar'],
  ['Bulgarian split squat', 'Bulgarian split squat', 'Ben', 'Hantlar'],
  ['Gobletböj', 'Goblet squat', 'Ben', 'Hantlar'],
  ['Step-ups', 'Step-ups', 'Ben', 'Hantlar'],
  ['Benpress', 'Leg press', 'Ben', 'Maskin'],
  ['Hackenschmidt', 'Hack squat', 'Ben', 'Maskin'],
  ['Benspark', 'Leg extension', 'Ben', 'Maskin'],
  ['Liggande lårcurl', 'Lying leg curl', 'Ben', 'Maskin'],
  ['Sittande lårcurl', 'Seated leg curl', 'Ben', 'Maskin'],
  ['Stående vadpress', 'Standing calf raise', 'Ben', 'Maskin'],
  ['Sittande vadpress', 'Seated calf raise', 'Ben', 'Maskin'],
  ['Adduktormaskin', 'Hip adduction machine', 'Ben', 'Maskin'],
  ['Abduktormaskin', 'Hip abduction machine', 'Ben', 'Maskin'],
  ['Kettlebellsving', 'Kettlebell swing', 'Ben', 'Kettlebell'],
  ['Rumänska marklyft med hantlar', 'Dumbbell Romanian deadlift', 'Ben', 'Hantlar'],
  ['Knäböj med kroppsvikt', 'Bodyweight squat', 'Ben', 'Kroppsvikt', 'bodyweight'],
  ['Utfall med kroppsvikt', 'Bodyweight lunges', 'Ben', 'Kroppsvikt', 'bodyweight'],
  ['Höftlyft på golvet', 'Glute bridge', 'Ben', 'Kroppsvikt', 'bodyweight'],
  ['Pistol squats', 'Pistol squats', 'Ben', 'Kroppsvikt', 'bodyweight'],
  // Biceps
  ['Skivstångscurl', 'Barbell curl', 'Biceps', 'Skivstång'],
  ['EZ-stångscurl', 'EZ-bar curl', 'Biceps', 'Skivstång'],
  ['Hantelcurl', 'Dumbbell curl', 'Biceps', 'Hantlar'],
  ['Hammercurl', 'Hammer curl', 'Biceps', 'Hantlar'],
  ['Lutande hantelcurl', 'Incline dumbbell curl', 'Biceps', 'Hantlar'],
  ['Koncentrationscurl', 'Concentration curl', 'Biceps', 'Hantlar'],
  ['Scottcurl', 'Preacher curl', 'Biceps', 'Maskin'],
  ['Kabelcurl', 'Cable curl', 'Biceps', 'Kabel'],
  // Triceps
  ['Smal bänkpress', 'Close-grip bench press', 'Triceps', 'Skivstång'],
  ['Skull crushers', 'Skull crushers', 'Triceps', 'Skivstång'],
  ['Triceps pushdown', 'Triceps pushdown', 'Triceps', 'Kabel'],
  ['Triceps pushdown med rep', 'Rope triceps pushdown', 'Triceps', 'Kabel'],
  ['Fransk press över huvudet', 'Overhead cable triceps extension', 'Triceps', 'Kabel'],
  ['Tricepsextension med hantel', 'Dumbbell triceps extension', 'Triceps', 'Hantlar'],
  ['Kickbacks', 'Kickbacks', 'Triceps', 'Hantlar'],
  ['Bänkdips', 'Bench dips', 'Triceps', 'Kroppsvikt', 'bodyweight'],
  // Mage
  ['Plankan', 'Plank', 'Mage', 'Kroppsvikt', 'time'],
  ['Sidoplanka', 'Side plank', 'Mage', 'Kroppsvikt', 'time'],
  ['Situps', 'Sit-ups', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Crunches', 'Crunches', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Hängande benlyft', 'Hanging leg raise', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Kabelcrunch', 'Cable crunch', 'Mage', 'Kabel'],
  ['Ab wheel', 'Ab wheel', 'Mage', 'Övrigt', 'bodyweight'],
  ['Dead bug', 'Dead bug', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Russian twist', 'Russian twist', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Pallof press', 'Pallof press', 'Mage', 'Kabel'],
  // Kondition
  ['Löpband', 'Treadmill', 'Kondition', 'Maskin', 'time'],
  ['Roddmaskin', 'Rowing machine', 'Kondition', 'Maskin', 'time'],
  ['Crosstrainer', 'Elliptical', 'Kondition', 'Maskin', 'time'],
  ['Motionscykel', 'Exercise bike', 'Kondition', 'Maskin', 'time'],
  ['Airbike', 'Air bike', 'Kondition', 'Maskin', 'time'],
  ['Hopprep', 'Jump rope', 'Kondition', 'Övrigt', 'time'],
  ['Burpees', 'Burpees', 'Kondition', 'Kroppsvikt', 'bodyweight'],
  ['Farmers walk', "Farmer's walk", 'Kondition', 'Hantlar', 'time'],
]

function slug(name: string): string {
  return name
    .toLocaleLowerCase('sv')
    .replace(/[åä]/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** The built-in exercises with names in the given language; the ids are the same in both. */
export function library(language: Language): Exercise[] {
  return ENTRIES.map(([swedish, english, muscle, equipment, kind]) => ({
    id: `lib-${slug(swedish)}`,
    name: language === 'sv' ? swedish : english,
    muscle,
    equipment,
    kind: kind ?? (equipment === 'Kroppsvikt' ? 'bodyweight' : 'weight'),
    custom: false,
  }))
}
