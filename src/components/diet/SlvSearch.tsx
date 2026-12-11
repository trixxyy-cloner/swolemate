import { useMemo, useState } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { useFoodDatabase } from '../../hooks/useFoodDatabase.ts'
import { searchFoods, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { foodItem } from '../../lib/meals.ts'
import { secondaryButton } from '../training/ui.tsx'
import { ResultList } from './FoodPicker.tsx'

type SlvSearchProps = {
  proteinOnly: boolean
  onPick: (food: Food) => void
  onCancel: () => void
}

const MAX_RESULTS = 30

/** Search Livsmedelsverket for something close to a scanned product, to borrow its values. */
export function SlvSearch({ proteinOnly, onPick, onCancel }: SlvSearchProps) {
  const { database, failed, retry } = useFoodDatabase()
  const [query, setQuery] = useState('')
  useBack(onCancel)

  const results = useMemo(
    () =>
      searchFoods(database?.foods ?? [], query)
        .slice(0, MAX_RESULTS)
        .map((food) => ({ item: foodItem(food), food })),
    [database, query],
  )

  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted">{t('Välj det som liknar varan mest. Du kan ändra värdena efteråt.')}</p>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('Sök, till exempel mellanmjölk')}
        aria-label={t('Sök livsmedel')}
        autoFocus
        className="h-12 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-accent"
      />
      <ResultList
        title={t('Livsmedelsverket')}
        results={results}
        proteinOnly={proteinOnly}
        onPick={({ food }) => food && onPick(food)}
      />
      {failed ? (
        <button type="button" onClick={retry} className={`${secondaryButton} text-link`}>
          {t('Försök igen')}
        </button>
      ) : database === null ? (
        <p className="text-muted">{t('Laddar livsmedel …')}</p>
      ) : (
        query.trim() !== '' && results.length === 0 && <p className="text-muted">{t('Inget livsmedel heter så.')}</p>
      )}
      <button type="button" onClick={onCancel} className={secondaryButton}>
        {t('Tillbaka')}
      </button>
    </div>
  )
}
