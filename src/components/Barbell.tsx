const plates = [
  { color: 'bg-plate-green', width: 'w-3.5' },
  { color: 'bg-plate-yellow', width: 'w-4' },
  { color: 'bg-plate-blue', width: 'w-4.5' },
  { color: 'bg-plate-red', width: 'w-5' },
]

function Side({ reverse }: { reverse?: boolean }) {
  const ordered = reverse ? [...plates].reverse() : plates
  return (
    <div className="flex items-center gap-[3px]">
      {!reverse && <div className="h-15 w-2.5 rounded bg-steel" />}
      {ordered.map((p) => (
        <div key={p.color} className={`h-35 rounded-[5px] ${p.width} ${p.color}`} />
      ))}
      {reverse && <div className="h-15 w-2.5 rounded bg-steel" />}
    </div>
  )
}

/** A fully loaded bar: the app's mark on the login screen. */
export function Barbell() {
  return (
    <div aria-hidden="true" className="flex h-38 items-center justify-center">
      <div className="h-5.5 w-4 rounded-sm bg-steel" />
      <Side />
      <div className="h-8 w-2.5 rounded-sm bg-steel-dark" />
      <div className="h-3 w-22 bg-steel" />
      <div className="h-8 w-2.5 rounded-sm bg-steel-dark" />
      <Side reverse />
      <div className="h-5.5 w-4 rounded-sm bg-steel" />
    </div>
  )
}
