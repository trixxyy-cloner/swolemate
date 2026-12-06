type PlaceholderScreenProps = { title: string; text: string }

/** Stands in for a tab whose features arrive in a later version. */
export function PlaceholderScreen({ title, text }: PlaceholderScreenProps) {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="font-display text-title leading-none font-extrabold">{title}</h1>
      <p className="text-lg">{text}</p>
      <p className="text-muted">Kommer i nästa version.</p>
    </section>
  )
}
