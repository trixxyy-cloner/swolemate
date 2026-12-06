import { BAR_KG, platesPerSide } from '../../lib/plates.ts'
import { formatKg } from '../../lib/workout.ts'

// Sizes and colors follow real bumper and change plates.
const PLATE_STYLE: Record<number, string> = {
  25: 'w-4 h-26 bg-plate-red',
  20: 'w-3.5 h-26 bg-plate-blue',
  15: 'w-3 h-26 bg-plate-yellow',
  10: 'w-2.5 h-26 bg-plate-green',
  5: 'w-2.25 h-16.5 bg-plate-white ring-1 ring-steel',
  2.5: 'w-1.75 h-12.5 bg-plate-black ring-1 ring-steel',
  1.25: 'w-1.5 h-10 bg-steel',
}

function caption(weight: number, plates: number[], leftover: number): string {
  if (weight < BAR_KG) return `Lättare än stången, som väger ${BAR_KG} kg`
  const base = plates.length ? `Per sida: ${plates.map(formatKg).join(' + ')} kg, stång ${BAR_KG} kg` : `Tom stång, ${BAR_KG} kg`
  return leftover > 0 ? `${base}. ${formatKg(leftover)} kg går inte att lasta.` : base
}

/** The bar loaded with the weight being logged, so nobody has to count plates in their head. */
export function PlateBar({ weight }: { weight: number }) {
  const { plates, leftover } = platesPerSide(weight)
  const side = (list: number[]) => (
    <div className="flex items-center gap-0.5">
      {list.map((kg, i) => (
        <div key={i} className={`rounded ${PLATE_STYLE[kg]}`} />
      ))}
    </div>
  )

  return (
    <div className="flex flex-col items-center gap-2.5 rounded-2xl bg-surface px-3 pt-4 pb-3.5">
      <div role="img" aria-label={`Skivstång laddad med ${formatKg(weight)} kilo`} className="flex h-28 w-full items-center justify-center">
        <div className="h-4.5 w-3.5 rounded-sm bg-steel" />
        {side([...plates].reverse())}
        <div className="h-6.5 w-2 rounded-xs bg-steel-dark" />
        <div className="h-2.5 max-w-38 grow bg-steel" />
        <div className="h-6.5 w-2 rounded-xs bg-steel-dark" />
        {side(plates)}
        <div className="h-4.5 w-3.5 rounded-sm bg-steel" />
      </div>
      <p className="text-center text-sm text-muted">{caption(weight, plates, leftover)}</p>
    </div>
  )
}
