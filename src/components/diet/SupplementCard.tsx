import { useState } from 'react'
import { useCollection } from '../../hooks/useCollection.ts'
import { t } from '../../lib/i18n.ts'
import { checklist, parseSupplement, parseSupplementDay } from '../../lib/supplements.ts'
import { saveTaken } from '../../lib/supplementStore.ts'
import { CheckIcon } from '../icons.tsx'
import { linkButton, secondaryButton } from '../training/ui.tsx'
import { SupplementSheet } from './SupplementSheet.tsx'

/** The day's vitamins, creatine and the like, ticked off one by one. */
export function SupplementCard({ uid, date }: { uid: string; date: string }) {
  const supplements = useCollection(uid, 'supplements', parseSupplement)
  const days = useCollection(uid, 'supplementDays', parseSupplementDay)
  const [editing, setEditing] = useState(false)

  if (supplements.loading || days.loading) return null

  const rows = checklist(supplements.items, days.items, date)

  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Tillskott')}</h2>
        {rows.length > 0 && (
          <span className="flex items-center gap-3">
            <span aria-live="polite" className="text-muted">
              {t('{n} av {total}', { n: rows.filter((r) => r.taken).length, total: rows.length })}
            </span>
            <button type="button" onClick={() => setEditing(true)} aria-label={t('Ändra tillskott')} className={linkButton}>
              {t('Ändra')}
            </button>
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <button type="button" onClick={() => setEditing(true)} className={secondaryButton}>
          {t('Lägg till vitaminer, kreatin …')}
        </button>
      ) : (
        <ul className="flex flex-col rounded-3xl bg-surface">
          {rows.map(({ supplement, taken }) => (
            <li key={supplement.id} className="border-b border-line last:border-b-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={taken}
                onClick={() => saveTaken(uid, date, supplement.id, !taken)}
                className="flex min-h-14 w-full items-center gap-3.5 px-4 py-2.5 text-left"
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full ${taken ? 'bg-accent text-on-accent' : 'border-2 border-muted'}`}
                >
                  {taken && <CheckIcon className="size-4.5" />}
                </span>
                <span className="min-w-0 grow font-semibold break-words">{supplement.name}</span>
                {supplement.dose && <span className="max-w-2/5 shrink-0 text-right text-sm text-muted">{supplement.dose}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && <SupplementSheet uid={uid} supplements={rows.map((r) => r.supplement)} onClose={() => setEditing(false)} />}
    </section>
  )
}
