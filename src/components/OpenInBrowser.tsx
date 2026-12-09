import { useEffect } from 'react'
import { isIos, realBrowserLink } from '../lib/browser.ts'
import { t } from '../lib/i18n.ts'
import { Barbell } from './Barbell.tsx'
import { primaryButton } from './training/ui.tsx'

/** Sends people on from the browsers built into chat apps, where neither sign-in nor install works. */
export function OpenInBrowser() {
  const browser = isIos(navigator.userAgent) ? 'Safari' : 'Chrome'
  const link = realBrowserLink(`${window.location.origin}/`, navigator.userAgent)

  // Try to jump straight away; some apps block that without a tap, so the button stays as backup.
  useEffect(() => {
    // A plain http(s) link would not leave the app, just reload this page forever.
    if (!/^https?:/.test(link)) window.location.href = link
  }, [link])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-6 text-center">
      <Barbell />
      <h1 className="text-[32px] leading-tight font-bold tracking-tight">{t('Öppna i {browser}', { browser })}</h1>
      <p className="text-muted">
        {t('Länken öppnades inne i en annan app. För att logga in och installera Swolemate behöver den öppnas i {browser}.', { browser })}
      </p>
      <a href={link} className={primaryButton}>
        {t('Öppna i {browser}', { browser })}
      </a>
      <p className="text-sm text-muted">
        {t('Fungerar inte knappen? Tryck på ⋮ eller ⋯ i hörnet och välj att öppna i webbläsaren.')}
      </p>
    </main>
  )
}
