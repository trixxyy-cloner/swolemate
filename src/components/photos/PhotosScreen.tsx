import { useRef, useState, type ChangeEvent } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useCollection } from '../../hooks/useCollection.ts'
import { useNow } from '../../hooks/useNow.ts'
import { useScreenScroll } from '../../hooks/useScreenScroll.ts'
import { formatDecimal, parseBodyDay } from '../../lib/body.ts'
import { dateKey, keyToTime, todayLabel } from '../../lib/dates.ts'
import { t } from '../../lib/i18n.ts'
import { newestFirst, parsePhoto } from '../../lib/photos.ts'
import { deletePhoto } from '../../lib/photoStore.ts'
import { Loader } from '../Loader.tsx'
import { ScreenHeader, Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'
import { AddPhotoSheet } from './AddPhotoSheet.tsx'
import { ComparePhotos } from './ComparePhotos.tsx'
import { FullPhoto } from './FullPhoto.tsx'
import { photoDate } from './photoDate.ts'

type View = { kind: 'home' } | { kind: 'compare' } | { kind: 'photo'; id: string }

/** The photo diary: pictures by day, to see how far you have come. */
export function PhotosScreen({ uid, onBack }: { uid: string; onBack: () => void }) {
  const stored = useCollection(uid, 'photos', parsePhoto)
  const body = useCollection(uid, 'bodyMetrics', parseBodyDay)
  const today = dateKey(useNow(60_000))
  const [view, setView] = useState<View>({ kind: 'home' })
  const [adding, setAdding] = useState<File | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const libraryRef = useRef<HTMLInputElement>(null)

  const home = () => {
    setConfirmDelete(false)
    setView({ kind: 'home' })
  }
  useBack(home, view.kind !== 'home')
  useScreenScroll(view.kind)

  if (stored.loading || body.loading) return <Loader />

  const photos = newestFirst(stored.items)
  const weightOn = (date: string) => body.items.find((d) => d.date === date)?.weight ?? null

  function choose(event: ChangeEvent<HTMLInputElement>) {
    setAdding(event.target.files?.[0] ?? null)
    // So the same picture can be chosen again.
    event.target.value = ''
  }

  if (view.kind === 'compare' && photos.length > 1) {
    return <ComparePhotos uid={uid} photos={photos} weightOn={weightOn} onBack={home} />
  }

  const opened = view.kind === 'photo' ? photos.find((p) => p.id === view.id) : undefined
  if (opened) {
    const weight = weightOn(opened.date)
    return (
      <div className="flex flex-col gap-4">
        <ScreenHeader title={t('Bilddagbok')} onBack={home} />
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tight">{photoDate(opened.date)}</h1>
          {weight !== null && <p className="text-muted">{formatDecimal(weight)} kg</p>}
        </div>
        <FullPhoto key={opened.id} uid={uid} photo={opened} />
        <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
          {t('Ta bort bilden')}
        </button>
        {confirmDelete && (
          <Sheet title={t('Ta bort bilden?')} onClose={() => setConfirmDelete(false)}>
            <p className="text-muted">{t('Den går inte att få tillbaka.')}</p>
            <button
              type="button"
              onClick={() => {
                deletePhoto(uid, opened.id)
                home()
              }}
              className={`${primaryButton} bg-plate-red`}
            >
              {t('Ta bort bilden')}
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
              {t('Behåll den')}
            </button>
          </Sheet>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={t('Jag')} onBack={onBack} />
      <h1 className="text-title leading-tight font-bold tracking-tight">{t('Bilddagbok')}</h1>

      {photos.length === 0 && (
        <p className="text-muted">{t('Ta en bild då och då, gärna på samma plats och i samma ljus, så syns skillnaden.')}</p>
      )}

      {/* Two buttons, as Android's picker for pictures does not always offer the camera. */}
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => cameraRef.current?.click()} className={primaryButton}>
          {t('Ta en bild')}
        </button>
        <button type="button" onClick={() => libraryRef.current?.click()} className={`${secondaryButton} h-14`}>
          {t('Välj en bild')}
        </button>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={choose} hidden />
      <input ref={libraryRef} type="file" accept="image/*" onChange={choose} hidden />

      {photos.length > 1 && (
        <button type="button" onClick={() => setView({ kind: 'compare' })} className={secondaryButton}>
          {t('Jämför två bilder')}
        </button>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2">
          {photos.map((photo) => {
            const weight = weightOn(photo.date)
            return (
              <li key={photo.id}>
                <button
                  type="button"
                  onClick={() => setView({ kind: 'photo', id: photo.id })}
                  aria-label={t('Visa bilden från {date}', { date: todayLabel(keyToTime(photo.date)) })}
                  className="flex w-full flex-col gap-1 text-left"
                >
                  <img src={photo.thumb} alt="" className="aspect-3/4 w-full rounded-2xl bg-surface object-cover" />
                  <span className="px-1 text-[13px] font-semibold">{photoDate(photo.date)}</span>
                  {weight !== null && <span className="-mt-1 px-1 text-[13px] text-muted">{formatDecimal(weight)} kg</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-sm text-muted">
        {t('Bilderna sparas på ditt konto och visas inte för andra i appen. Den som driver appen kan tekniskt sett komma åt dem.')}
      </p>

      {adding && <AddPhotoSheet uid={uid} file={adding} today={today} onClose={() => setAdding(null)} />}
    </div>
  )
}
