import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useBack } from '../../hooks/useBack.ts'
import { isStoreCode, lookupProduct, readBarcode, type Product } from '../../lib/barcode.ts'
import { foodFromProduct, type Food } from '../../lib/foods.ts'
import { t } from '../../lib/i18n.ts'
import { lookupShared, shareProduct } from '../../lib/sharedProducts.ts'
import { primaryButton, secondaryButton } from '../training/ui.tsx'
import { Camera } from './Camera.tsx'
import { FoodForm } from './FoodForm.tsx'
import { SlvSearch } from './SlvSearch.tsx'

type ScanScreenProps = {
  uid: string
  /** Own foods: one scanned before is found here, also offline. */
  foods: Food[]
  proteinOnly: boolean
  /** The food may be new and not stored yet. */
  onFound: (food: Food) => void
  onClose: () => void
}

type Status =
  | { kind: 'scanning' }
  | { kind: 'looking' }
  | { kind: 'failed'; code: string }
  | { kind: 'store' }
  /** Unknown, or known but without all nutrients. */
  | { kind: 'incomplete'; code: string; product: Product | null }
  /** Looking in Livsmedelsverket for values to borrow. */
  | { kind: 'choosing'; code: string; product: Product | null }

export function ScanScreen({ uid, foods, proteinOnly, onFound, onClose }: ScanScreenProps) {
  const id = useId()
  const [status, setStatus] = useState<Status>({ kind: 'scanning' })
  const [typed, setTyped] = useState('')
  const [typedWrong, setTypedWrong] = useState(false)
  /** Livsmedelsverket's values the person picked for an unknown product. */
  const [borrowed, setBorrowed] = useState<Food | null>(null)
  const lookup = useRef<AbortController | null>(null)
  useBack(onClose)

  useEffect(() => () => lookup.current?.abort(), [])

  async function handleCode(code: string) {
    const saved = foods.find((f) => f.barcode === code)
    if (saved) {
      onFound(saved)
      return
    }
    if (isStoreCode(code)) {
      setStatus({ kind: 'store' })
      return
    }
    setStatus({ kind: 'looking' })
    lookup.current?.abort()
    const controller = new AbortController()
    lookup.current = controller
    // Both at once, so a product nobody has shared costs no extra wait.
    const fromOff = lookupProduct(code, controller.signal)
    // Handled below; without this a failed lookup would be reported as unhandled while the shared one runs.
    fromOff.catch(() => {})
    const shared = await lookupShared(code)
    if (controller.signal.aborted) return
    if (shared) {
      controller.abort()
      onFound(shared)
      return
    }
    try {
      const product = await fromOff
      if (controller.signal.aborted) return
      const food = product && foodFromProduct(code, product, Date.now())
      if (food) onFound(food)
      else setStatus({ kind: 'incomplete', code, product })
    } catch (error) {
      if (controller.signal.aborted) return
      console.error('Could not look up the barcode', error)
      setStatus({ kind: 'failed', code })
    }
  }

  // The camera needs a callback that never changes, while this one follows the latest foods.
  const latestHandler = useRef(handleCode)
  useEffect(() => {
    latestHandler.current = handleCode
  })
  const onCode = useCallback((code: string) => void latestHandler.current(code), [])

  function submitTyped(event: FormEvent) {
    event.preventDefault()
    const code = readBarcode(typed)
    setTypedWrong(code === null)
    if (code !== null) void handleCode(code)
  }

  function scanAgain() {
    setTyped('')
    setBorrowed(null)
    setStatus({ kind: 'scanning' })
  }

  return (
    <div className="animate-screen fixed inset-0 z-30 overflow-y-auto bg-bg">
      <div className="relative mx-auto flex min-h-full max-w-md flex-col">
        {status.kind === 'scanning' && <Camera onCode={onCode} />}
        <button
          type="button"
          onClick={onClose}
          className={`flex min-h-11 items-center rounded-xl px-3.5 font-semibold ${
            status.kind === 'scanning'
              ? 'absolute top-[calc(1rem+env(safe-area-inset-top))] left-4 bg-plate-black/70 text-chalk'
              : 'mt-[calc(1rem+env(safe-area-inset-top))] ml-5 self-start bg-surface'
          }`}
        >
          {t('Stäng')}
        </button>
        <div className="flex flex-col gap-3 px-5 pt-5 pb-10">{renderPanel()}</div>
      </div>
    </div>
  )

  function renderPanel() {
    const title = 'font-display text-3xl font-extrabold'
    const again = (
      <button type="button" onClick={scanAgain} className={secondaryButton}>
        {t('Scanna igen')}
      </button>
    )

    switch (status.kind) {
      case 'scanning':
        return (
          <form onSubmit={submitTyped} className="flex flex-col gap-2">
            <label htmlFor={`${id}-code`} className="text-sm font-semibold text-muted">
              {t('Eller skriv siffrorna under streckkoden')}
            </label>
            <div className="flex gap-2">
              <input
                id={`${id}-code`}
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="search"
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value)
                  setTypedWrong(false)
                }}
                aria-invalid={typedWrong}
                aria-describedby={typedWrong ? `${id}-error` : undefined}
                className="h-12 w-full min-w-0 rounded-2xl bg-surface px-4 text-base outline-none focus:ring-2 focus:ring-accent"
              />
              <button type="submit" className={secondaryButton}>
                {t('Sök')}
              </button>
            </div>
            {typedWrong && (
              <p id={`${id}-error`} role="alert" className="font-semibold text-plate-red">
                {t('Siffrorna stämmer inte. Kolla att alla är med.')}
              </p>
            )}
          </form>
        )
      case 'looking':
        return (
          <p role="status" className={title}>
            {t('Letar upp varan …')}
          </p>
        )
      case 'failed': {
        const { code } = status
        return (
          <>
            <h1 className={title}>{t('Ingen kontakt')}</h1>
            <p className="text-muted">{t('Varan gick inte att hämta. Nya varor behöver nät, sparade fungerar utan.')}</p>
            <button type="button" onClick={() => void handleCode(code)} className={primaryButton}>
              {t('Försök igen')}
            </button>
            <button
              type="button"
              onClick={() => setStatus({ kind: 'incomplete', code, product: null })}
              className={secondaryButton}
            >
              {t('Fyll i själv')}
            </button>
            {again}
          </>
        )
      }
      case 'store':
        return (
          <>
            <h1 className={title}>{t('Butikens egen kod')}</h1>
            <p className="text-muted">
              {t('Lösvikt och manuell disk har koder som bara butiken känner till. Sök på namnet under Utan streckkod.')}
            </p>
            {again}
          </>
        )
      case 'choosing': {
        const { code, product } = status
        return (
          <>
            <h1 className={title}>{t('Välj från Livsmedelsverket')}</h1>
            <SlvSearch
              proteinOnly={proteinOnly}
              onPick={(food) => {
                setBorrowed(food)
                setStatus({ kind: 'incomplete', code, product })
              }}
              onCancel={() => setStatus({ kind: 'incomplete', code, product })}
            />
          </>
        )
      }
      case 'incomplete': {
        const { code, product } = status
        return (
          <>
            <h1 className={title}>{product ? t('Värden saknas') : t('Okänd vara')}</h1>
            <p className="text-muted">
              {borrowed
                ? t('Värdena kommer från {name}. Ge varan ett eget namn, så känns den igen nästa gång.', {
                    name: borrowed.name,
                  })
                : product
                  ? t('Alla näringsvärden finns inte hos Open Food Facts. Fyll i resten från förpackningen.')
                  : t('Fyll i värdena från förpackningen, så känns varan igen nästa gång.')}
            </p>
            <button
              type="button"
              onClick={() => setStatus({ kind: 'choosing', code, product })}
              className={`${secondaryButton} text-link`}
            >
              {borrowed ? t('Välj ett annat från Livsmedelsverket') : t('Välj från Livsmedelsverket')}
            </button>
            <FoodForm
              // A new pick starts the form over with its values.
              key={borrowed?.id ?? 'own'}
              uid={uid}
              food={null}
              draft={{
                name: product?.name ?? borrowed?.name,
                per100: borrowed?.per100 ?? product?.per100,
                packageGrams: product?.packageGrams,
                barcode: code,
              }}
              proteinOnly={proteinOnly}
              onSaved={(food) => {
                shareProduct(uid, food)
                onFound(food)
              }}
              onCancel={scanAgain}
            />
          </>
        )
      }
    }
  }
}
