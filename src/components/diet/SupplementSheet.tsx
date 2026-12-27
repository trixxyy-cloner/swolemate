import { useId, useState, type FormEvent } from 'react'
import { t } from '../../lib/i18n.ts'
import { newId } from '../../lib/store.ts'
import { DOSE_MAX, NAME_MAX, type Supplement } from '../../lib/supplements.ts'
import { deleteSupplement, saveSupplement } from '../../lib/supplementStore.ts'
import { ChevronRightIcon } from '../icons.tsx'
import { Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'

type SupplementSheetProps = { uid: string; supplements: Supplement[]; onClose: () => void }

/** The person's own list: add one, or tap one to change or remove it. */
export function SupplementSheet({ uid, supplements, onClose }: SupplementSheetProps) {
  const [changing, setChanging] = useState<Supplement | null>(null)
  // Counts what was added, so the form starts empty again for the next one.
  const [added, setAdded] = useState(0)

  if (changing) {
    return (
      <Sheet title={t('Ändra tillskott')} onClose={onClose}>
        <SupplementForm
          uid={uid}
          supplement={changing}
          onSaved={() => setChanging(null)}
        />
        <button
          type="button"
          onClick={() => {
            deleteSupplement(uid, changing.id)
            setChanging(null)
          }}
          className={`${secondaryButton} text-plate-red`}
        >
          {t('Ta bort')}
        </button>
        <button type="button" onClick={() => setChanging(null)} className={secondaryButton}>
          {t('Tillbaka')}
        </button>
      </Sheet>
    )
  }

  return (
    <Sheet title={t('Mina tillskott')} onClose={onClose}>
      {supplements.length > 0 && (
        <ul className="flex shrink-0 flex-col rounded-3xl bg-surface">
          {supplements.map((supplement) => (
            <li key={supplement.id} className="border-b border-line last:border-b-0">
              <button
                type="button"
                onClick={() => setChanging(supplement)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left"
              >
                <span className="flex min-w-0 grow flex-col">
                  <span className="font-semibold break-words">{supplement.name}</span>
                  {supplement.dose && <span className="text-sm text-muted">{supplement.dose}</span>}
                </span>
                <ChevronRightIcon className="size-5 shrink-0 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <SupplementForm key={added} uid={uid} supplement={null} onSaved={() => setAdded(added + 1)} />
    </Sheet>
  )
}

type SupplementFormProps = { uid: string; supplement: Supplement | null; onSaved: () => void }

function SupplementForm({ uid, supplement, onSaved }: SupplementFormProps) {
  const id = useId()
  const [name, setName] = useState(supplement?.name ?? '')
  const [dose, setDose] = useState(supplement?.dose ?? '')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim() === '') return
    saveSupplement(uid, {
      id: supplement?.id ?? newId(uid, 'supplements'),
      name: name.trim(),
      dose: dose.trim(),
      createdAt: supplement?.createdAt ?? Date.now(),
    })
    onSaved()
  }

  const field = 'h-12 w-full rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-accent'

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={`${id}-name`} className="text-sm font-semibold text-muted">
        {t('Namn')}
      </label>
      <input
        id={`${id}-name`}
        value={name}
        maxLength={NAME_MAX}
        autoComplete="off"
        placeholder={t('Till exempel kreatin')}
        onChange={(event) => setName(event.target.value)}
        className={field}
      />
      <label htmlFor={`${id}-dose`} className="text-sm font-semibold text-muted">
        {t('Mängd (valfritt)')}
      </label>
      <input
        id={`${id}-dose`}
        value={dose}
        maxLength={DOSE_MAX}
        autoComplete="off"
        placeholder={t('Till exempel 5 g eller 1 tablett')}
        onChange={(event) => setDose(event.target.value)}
        className={field}
      />
      <button type="submit" disabled={name.trim() === ''} className={`${primaryButton} mt-1`}>
        {supplement ? t('Spara') : t('Lägg till')}
      </button>
    </form>
  )
}
