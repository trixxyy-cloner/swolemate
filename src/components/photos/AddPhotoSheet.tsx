import { useEffect, useId, useState } from 'react'
import { t } from '../../lib/i18n.ts'
import { savePhoto } from '../../lib/photoStore.ts'
import { shrinkImage, type ShrunkImage } from '../../lib/shrinkImage.ts'
import { Sheet, primaryButton } from '../training/ui.tsx'

type AddPhotoSheetProps = { uid: string; file: File; today: string; onClose: () => void }

/** A look at the chosen picture and which day it belongs to, before it is saved. */
export function AddPhotoSheet({ uid, file, today, onClose }: AddPhotoSheetProps) {
  const id = useId()
  const [date, setDate] = useState(today)
  const [image, setImage] = useState<ShrunkImage | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let gone = false
    let url: string | null = null
    shrinkImage(file)
      .then((shrunk) => {
        if (gone) return
        url = URL.createObjectURL(new Blob([shrunk.full.slice()], { type: 'image/jpeg' }))
        setImage(shrunk)
        setPreview(url)
      })
      .catch((error: unknown) => {
        console.error('Could not read the picture', error)
        if (!gone) setFailed(true)
      })
    return () => {
      gone = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [file])

  return (
    <Sheet title={t('Ny bild')} onClose={onClose}>
      {failed ? (
        <p role="alert" className="font-semibold text-plate-red">
          {t('Bilden gick inte att läsa. Prova en annan bild.')}
        </p>
      ) : (
        <>
          {preview ? (
            <img src={preview} alt="" className="max-h-[45dvh] w-full rounded-2xl object-contain" />
          ) : (
            <p role="status" className="flex h-[45dvh] items-center justify-center text-muted">
              {t('Laddar')}
            </p>
          )}
          <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 rounded-2xl bg-surface px-4">
            <label htmlFor={`${id}-date`}>{t('Dag')}</label>
            <input
              id={`${id}-date`}
              type="date"
              value={date}
              max={today}
              onChange={(event) => {
                const next = event.target.value
                if (next !== '' && next <= today) setDate(next)
              }}
              className="h-11 rounded-lg bg-bg px-2 font-semibold outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button
            type="button"
            disabled={image === null}
            onClick={() => {
              if (!image) return
              savePhoto(uid, date, image)
              onClose()
            }}
            className={`${primaryButton} shrink-0`}
          >
            {t('Spara')}
          </button>
        </>
      )}
    </Sheet>
  )
}
