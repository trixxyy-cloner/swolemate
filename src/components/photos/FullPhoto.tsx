import { useEffect, useState } from 'react'
import { keyToTime, todayLabel } from '../../lib/dates.ts'
import { t } from '../../lib/i18n.ts'
import type { Photo } from '../../lib/photos.ts'
import { loadFullImage } from '../../lib/photoStore.ts'

/** The full picture, with the small one in its place until it is loaded. Give it the photo's id as key. */
export function FullPhoto({ uid, photo }: { uid: string; photo: Photo }) {
  const [full, setFull] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let gone = false
    loadFullImage(uid, photo.id)
      .then((src) => {
        if (gone) return
        setFull(src)
        setFailed(src === null)
      })
      .catch((error: unknown) => {
        console.error('Could not load the photo', error)
        if (!gone) setFailed(true)
      })
    return () => {
      gone = true
    }
  }, [uid, photo.id])

  return (
    <span className="flex w-full flex-col gap-1.5">
      <img
        src={full ?? photo.thumb}
        alt={t('Bild från {date}', { date: todayLabel(keyToTime(photo.date)) })}
        className="aspect-3/4 w-full rounded-2xl bg-surface object-contain"
      />
      {failed && <span className="text-sm text-muted">{t('Den skarpa bilden gick inte att hämta. Försök igen när du har nät.')}</span>}
    </span>
  )
}
