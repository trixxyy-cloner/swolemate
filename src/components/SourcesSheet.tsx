import { useFoodDatabase } from '../hooks/useFoodDatabase.ts'
import { Sheet, secondaryButton } from './training/ui.tsx'

/** The credit that the licences of both databases (CC BY 4.0 and ODbL) ask for. */
export function SourcesSheet({ onClose }: { onClose: () => void }) {
  const { database } = useFoodDatabase()
  const link = 'font-semibold text-link underline'
  return (
    <Sheet title="Källor för näringsdata" onClose={onClose}>
      <p>
        Livsmedel utan streckkod kommer från{' '}
        <a href="https://www.livsmedelsverket.se/livsmedelsdatabasen" target="_blank" rel="noreferrer" className={link}>
          Livsmedelsverkets livsmedelsdatabas
        </a>
        {database && `, version ${database.version}`}. Licens:{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noreferrer" className={link}>
          CC BY 4.0
        </a>
        .
      </p>
      <p>
        Scannade varor kommer från{' '}
        <a href="https://openfoodfacts.org" target="_blank" rel="noreferrer" className={link}>
          Open Food Facts
        </a>{' '}
        och dess bidragsgivare. Licens:{' '}
        <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer" className={link}>
          ODbL
        </a>
        .
      </p>
      <p className="text-muted">Appen visar ett urval av näringsvärdena, avrundade till en decimal.</p>
      <button type="button" onClick={onClose} className={secondaryButton}>
        Stäng
      </button>
    </Sheet>
  )
}
