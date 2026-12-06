import type { Equipment, Exercise, ExerciseKind, Muscle } from '../lib/exercises.ts'

// [name, muscle, equipment, kind?]. Ids are derived from the names, so a name must never be changed
// once shipped: logged workouts point at the id.
type Entry = [string, Muscle, Equipment, ExerciseKind?]

const ENTRIES: Entry[] = [
  // Bröst
  ['Bänkpress', 'Bröst', 'Skivstång'],
  ['Lutande bänkpress', 'Bröst', 'Skivstång'],
  ['Nedåtlutande bänkpress', 'Bröst', 'Skivstång'],
  ['Hantelpress', 'Bröst', 'Hantlar'],
  ['Lutande hantelpress', 'Bröst', 'Hantlar'],
  ['Hantelflyes', 'Bröst', 'Hantlar'],
  ['Kabelflyes', 'Bröst', 'Kabel'],
  ['Bröstpress i maskin', 'Bröst', 'Maskin'],
  ['Pec deck', 'Bröst', 'Maskin'],
  ['Armhävningar', 'Bröst', 'Kroppsvikt', 'bodyweight'],
  ['Dips', 'Bröst', 'Kroppsvikt', 'bodyweight'],
  // Rygg
  ['Marklyft', 'Rygg', 'Skivstång'],
  ['Skivstångsrodd', 'Rygg', 'Skivstång'],
  ['Pendlayrodd', 'Rygg', 'Skivstång'],
  ['T-bar-rodd', 'Rygg', 'Skivstång'],
  ['Hantelrodd', 'Rygg', 'Hantlar'],
  ['Chins', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Pull-ups', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Latsdrag', 'Rygg', 'Kabel'],
  ['Latsdrag med smalt grepp', 'Rygg', 'Kabel'],
  ['Sittande kabelrodd', 'Rygg', 'Kabel'],
  ['Raka armar-pulldown', 'Rygg', 'Kabel'],
  ['Rodd i maskin', 'Rygg', 'Maskin'],
  ['Ryggresningar', 'Rygg', 'Kroppsvikt', 'bodyweight'],
  ['Good mornings', 'Rygg', 'Skivstång'],
  ['Shrugs', 'Rygg', 'Hantlar'],
  ['Skivstångsshrugs', 'Rygg', 'Skivstång'],
  // Axlar
  ['Militärpress', 'Axlar', 'Skivstång'],
  ['Push press', 'Axlar', 'Skivstång'],
  ['Sittande hantelpress', 'Axlar', 'Hantlar'],
  ['Arnoldpress', 'Axlar', 'Hantlar'],
  ['Sidolyft', 'Axlar', 'Hantlar'],
  ['Sidolyft i kabel', 'Axlar', 'Kabel'],
  ['Framåtlyft', 'Axlar', 'Hantlar'],
  ['Omvända flyes', 'Axlar', 'Hantlar'],
  ['Facepulls', 'Axlar', 'Kabel'],
  ['Axelpress i maskin', 'Axlar', 'Maskin'],
  ['Upprätt rodd', 'Axlar', 'Skivstång'],
  // Ben
  ['Knäböj', 'Ben', 'Skivstång'],
  ['Frontböj', 'Ben', 'Skivstång'],
  ['Rumänska marklyft', 'Ben', 'Skivstång'],
  ['Raka marklyft', 'Ben', 'Skivstång'],
  ['Höftlyft', 'Ben', 'Skivstång'],
  ['Utfall', 'Ben', 'Hantlar'],
  ['Bulgarian split squat', 'Ben', 'Hantlar'],
  ['Gobletböj', 'Ben', 'Hantlar'],
  ['Step-ups', 'Ben', 'Hantlar'],
  ['Benpress', 'Ben', 'Maskin'],
  ['Hackenschmidt', 'Ben', 'Maskin'],
  ['Benspark', 'Ben', 'Maskin'],
  ['Liggande lårcurl', 'Ben', 'Maskin'],
  ['Sittande lårcurl', 'Ben', 'Maskin'],
  ['Stående vadpress', 'Ben', 'Maskin'],
  ['Sittande vadpress', 'Ben', 'Maskin'],
  ['Adduktormaskin', 'Ben', 'Maskin'],
  ['Abduktormaskin', 'Ben', 'Maskin'],
  ['Kettlebellsving', 'Ben', 'Kettlebell'],
  ['Pistol squats', 'Ben', 'Kroppsvikt', 'bodyweight'],
  // Biceps
  ['Skivstångscurl', 'Biceps', 'Skivstång'],
  ['EZ-stångscurl', 'Biceps', 'Skivstång'],
  ['Hantelcurl', 'Biceps', 'Hantlar'],
  ['Hammercurl', 'Biceps', 'Hantlar'],
  ['Lutande hantelcurl', 'Biceps', 'Hantlar'],
  ['Koncentrationscurl', 'Biceps', 'Hantlar'],
  ['Scottcurl', 'Biceps', 'Maskin'],
  ['Kabelcurl', 'Biceps', 'Kabel'],
  // Triceps
  ['Smal bänkpress', 'Triceps', 'Skivstång'],
  ['Skull crushers', 'Triceps', 'Skivstång'],
  ['Triceps pushdown', 'Triceps', 'Kabel'],
  ['Triceps pushdown med rep', 'Triceps', 'Kabel'],
  ['Fransk press över huvudet', 'Triceps', 'Kabel'],
  ['Tricepsextension med hantel', 'Triceps', 'Hantlar'],
  ['Kickbacks', 'Triceps', 'Hantlar'],
  ['Bänkdips', 'Triceps', 'Kroppsvikt', 'bodyweight'],
  // Mage
  ['Plankan', 'Mage', 'Kroppsvikt', 'time'],
  ['Sidoplanka', 'Mage', 'Kroppsvikt', 'time'],
  ['Situps', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Crunches', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Hängande benlyft', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Kabelcrunch', 'Mage', 'Kabel'],
  ['Ab wheel', 'Mage', 'Övrigt', 'bodyweight'],
  ['Russian twist', 'Mage', 'Kroppsvikt', 'bodyweight'],
  ['Pallof press', 'Mage', 'Kabel'],
  // Kondition
  ['Löpband', 'Kondition', 'Maskin', 'time'],
  ['Roddmaskin', 'Kondition', 'Maskin', 'time'],
  ['Crosstrainer', 'Kondition', 'Maskin', 'time'],
  ['Motionscykel', 'Kondition', 'Maskin', 'time'],
  ['Airbike', 'Kondition', 'Maskin', 'time'],
  ['Hopprep', 'Kondition', 'Övrigt', 'time'],
  ['Burpees', 'Kondition', 'Kroppsvikt', 'bodyweight'],
  ['Farmers walk', 'Kondition', 'Hantlar', 'time'],
]

function slug(name: string): string {
  return name
    .toLocaleLowerCase('sv')
    .replace(/[åä]/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const LIBRARY: Exercise[] = ENTRIES.map(([name, muscle, equipment, kind]) => ({
  id: `lib-${slug(name)}`,
  name,
  muscle,
  equipment,
  kind: kind ?? (equipment === 'Kroppsvikt' ? 'bodyweight' : 'weight'),
  custom: false,
}))
