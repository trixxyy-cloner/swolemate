import { useState } from 'react'
import { formatChange, formatDecimal } from '../../lib/body.ts'
import { keyToTime, todayLabel } from '../../lib/dates.ts'
import { t } from '../../lib/i18n.ts'
import { timeBetween, type Photo } from '../../lib/photos.ts'
import { ScreenHeader } from '../training/ui.tsx'
import { FullPhoto } from './FullPhoto.tsx'
import { photoDate } from './photoDate.ts'

type ComparePhotosProps = {
  uid: string
  /** Newest first, at least two. */
  photos: Photo[]
  weightOn: (date: string) => number | null
  onBack: () => void
}

/** Two photos side by side, the oldest and the newest to begin with. */
export function ComparePhotos({ uid, photos, weightOn, onBack }: ComparePhotosProps) {
  const [chosen, setChosen] = useState<[string, string]>([photos.at(-1)!.id, photos[0]!.id])
  const [side, setSide] = useState<0 | 1>(0)

  // A photo removed on another phone falls back to the ends.
  const left = photos.find((p) => p.id === chosen[0]) ?? photos.at(-1)!
  const right = photos.find((p) => p.id === chosen[1]) ?? photos[0]!
  const [before, after] = [weightOn(left.date), weightOn(right.date)]

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={t('Bilddagbok')} onBack={onBack} />
      <h1 className="text-title leading-tight font-bold tracking-tight">{t('Jämför')}</h1>

      <div className="grid grid-cols-2 gap-2">
        {([left, right] as const).map((photo, i) => {
          const weight = weightOn(photo.date)
          return (
            <button
              key={i}
              type="button"
              aria-pressed={side === i}
              onClick={() => setSide(i as 0 | 1)}
              className={`flex flex-col gap-1.5 rounded-3xl border-2 p-1 text-left ${side === i ? 'border-accent' : 'border-transparent'}`}
            >
              <FullPhoto key={photo.id} uid={uid} photo={photo} />
              <span className="flex flex-col px-1.5 pb-1">
                <span className="font-semibold">{photoDate(photo.date)}</span>
                {weight !== null && <span className="text-sm text-muted">{formatDecimal(weight)} kg</span>}
              </span>
            </button>
          )
        })}
      </div>

      <p className="text-center text-lg font-bold">
        {timeBetween(left.date, right.date)}
        {before !== null && after !== null && `, ${formatChange(Math.round((after - before) * 10) / 10)} kg`}
      </p>

      <p className="text-sm text-muted">{t('Tryck på en av bilderna och välj sedan vilken som ska visas där.')}</p>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {photos.map((photo) => {
          const current = photo.id === (side === 0 ? left : right).id
          return (
            <button
              key={photo.id}
              type="button"
              aria-pressed={current}
              aria-label={t('Visa bilden från {date}', { date: todayLabel(keyToTime(photo.date)) })}
              onClick={() => setChosen(side === 0 ? [photo.id, right.id] : [left.id, photo.id])}
              className={`shrink-0 rounded-2xl border-2 p-0.5 ${current ? 'border-accent' : 'border-transparent'}`}
            >
              <img src={photo.thumb} alt="" className="h-24 w-18 rounded-xl object-cover" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
