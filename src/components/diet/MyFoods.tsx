import { useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useScreenScroll } from '../../hooks/useScreenScroll.ts'
import { deleteFood, saveFavourite } from '../../lib/dietStore.ts'
import { formatWhole, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { formatGoal } from '../../lib/profile.ts'
import { StarIcon } from '../icons.tsx'
import { ScreenHeader, Sheet, primaryButton, secondaryButton } from '../training/ui.tsx'
import { FoodForm } from './FoodForm.tsx'

type MyFoodsProps = { uid: string; foods: Food[]; proteinOnly: boolean; backLabel: string; onBack: () => void }

/** Own foods, which can be changed, and favourites from the database, which can only be removed. */
export function MyFoods({ uid, foods, proteinOnly, backLabel, onBack }: MyFoodsProps) {
  const [editing, setEditing] = useState<Food | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const close = () => {
    setConfirmDelete(false)
    setEditing(null)
  }
  useBack(close, editing !== null)
  useScreenScroll(editing ? 'food' : 'home')

  if (editing) {
    const food = editing === 'new' ? null : editing
    return (
      <div className="flex flex-col gap-4">
        <ScreenHeader title={t('Mina livsmedel')} onBack={close} />
        <h1 className="font-display text-title leading-none font-extrabold">{food ? t('Ändra') : t('Nytt livsmedel')}</h1>
        <FoodForm uid={uid} food={food} proteinOnly={proteinOnly} onSaved={close} onCancel={close} />
        {food && (
          <button type="button" onClick={() => setConfirmDelete(true)} className={`${secondaryButton} text-plate-red`}>
            {t('Ta bort livsmedlet')}
          </button>
        )}
        {food && confirmDelete && (
          <Sheet title={t('Ta bort {name}?', { name: food.name })} onClose={() => setConfirmDelete(false)}>
            <p className="text-muted">{t('Det du redan har loggat och dina recept ändras inte.')}</p>
            <button
              type="button"
              onClick={() => {
                deleteFood(uid, food.id)
                close()
              }}
              className={`${primaryButton} bg-plate-red`}
            >
              {t('Ta bort livsmedlet')}
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className={secondaryButton}>
              {t('Behåll det')}
            </button>
          </Sheet>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title={backLabel} onBack={onBack} />
      <h1 className="font-display text-title leading-none font-extrabold">{t('Mina livsmedel')}</h1>
      {foods.length === 0 ? (
        <p className="text-muted">{t('Här samlas dina egna livsmedel och dina favoriter.')}</p>
      ) : (
        <ul className="flex flex-col rounded-2xl bg-surface">
          {foods.map((food) => {
            const details = (
              <>
                <span className="font-semibold">{food.name}</span>
                <span className="text-sm text-muted">
                  {!proteinOnly && `${formatWhole(food.per100.kcal)} kcal, `}
                  {formatGoal(food.per100.protein)} g protein {t('per 100 g')}
                </span>
              </>
            )
            return (
              <li key={food.id} className="flex items-center border-b border-line pr-2 last:border-b-0">
                {food.source !== 'slv' ? (
                  <button
                    type="button"
                    onClick={() => setEditing(food)}
                    className="flex min-h-14 min-w-0 grow flex-col items-start justify-center px-4 py-2 text-left"
                  >
                    {details}
                  </button>
                ) : (
                  <div className="flex min-h-14 min-w-0 grow flex-col justify-center px-4 py-2">{details}</div>
                )}
                <button
                  type="button"
                  onClick={() => saveFavourite(uid, food, !food.favourite)}
                  aria-pressed={food.favourite}
                  aria-label={t('Favorit: {name}', { name: food.name })}
                  className="flex size-11 shrink-0 items-center justify-center"
                >
                  <StarIcon filled={food.favourite} className={`size-5.5 ${food.favourite ? 'text-plate-yellow' : 'text-muted'}`} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <button type="button" onClick={() => setEditing('new')} className={`${secondaryButton} text-link`}>
        {t('Nytt livsmedel')}
      </button>
    </div>
  )
}
