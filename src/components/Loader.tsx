import { t } from '../lib/i18n.ts'
export function Loader() {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status">
      <div className="size-10 animate-spin rounded-full border-4 border-line border-t-plate-blue" />
      <span className="sr-only">{t('Laddar')}</span>
    </div>
  )
}
