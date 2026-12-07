import { t } from '../lib/i18n.ts'
import { useFoodDatabase } from '../hooks/useFoodDatabase.ts'
import { Sheet, secondaryButton } from './training/ui.tsx'

/** The credit that the licences of both databases (CC BY 4.0 and ODbL) ask for. */
export function SourcesSheet({ onClose }: { onClose: () => void }) {
  const { database } = useFoodDatabase()
  const link = 'font-semibold text-link underline'
  return (
    <Sheet title={t('Källor för näringsdata')} onClose={onClose}>
      <p>
        {t('Livsmedel utan streckkod kommer från')}{' '}
        <a href="https://www.livsmedelsverket.se/livsmedelsdatabasen" target="_blank" rel="noreferrer" className={link}>
          {t('Livsmedelsverkets livsmedelsdatabas')}
        </a>
        {database && `, version ${database.version}`}. {t('Licens:')}{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noreferrer" className={link}>
          CC BY 4.0
        </a>
        .
      </p>
      <p>
        {t('Scannade varor kommer från')}{' '}
        <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer" className={link}>
          Open Food Facts
        </a>{' '}
        {t('och dess bidragsgivare.')} {t('Licens:')}{' '}
        <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer" className={link}>
          ODbL
        </a>
        .
      </p>
      <p className="text-muted">{t('Appen visar ett urval av näringsvärdena, avrundade till en decimal.')}</p>
      <button type="button" onClick={onClose} className={secondaryButton}>
        {t('Stäng')}
      </button>
    </Sheet>
  )
}
