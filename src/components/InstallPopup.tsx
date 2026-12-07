import { useState, type ReactNode } from 'react'
import { useCanPromptInstall } from '../hooks/useInstallPrompt.ts'
import { isIos, isPhone, isStandalone } from '../lib/browser.ts'
import { t } from '../lib/i18n.ts'
import { promptInstall } from '../lib/install.ts'
import { ShareIcon } from './icons.tsx'
import { Sheet, primaryButton, secondaryButton } from './training/ui.tsx'

const DISMISSED_KEY = 'swolemate.installDismissed'

function wasDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface font-bold">{n}</span>
      <span>{children}</span>
    </li>
  )
}

/** iPhone has no install button for web pages, so the steps are spelled out. */
function IosSteps() {
  return (
    <ol className="flex flex-col gap-3">
      <Step n={1}>
        {t('Tryck på')} <ShareIcon className="mx-0.5 inline size-5 align-text-bottom text-link" />{' '}
        <span className="font-semibold">{t('Dela')}</span> {t('(syns den inte, tryck först på ⋯)')}
      </Step>
      <Step n={2}>
        {t('Välj')} <span className="font-semibold">{t('Lägg till på hemskärmen')}</span>
      </Step>
      <Step n={3}>{t('Öppna appen från hemskärmen')}</Step>
    </ol>
  )
}

/** Shown on every visit in a phone's browser until the app is installed; closing it hides it for this visit. */
export function InstallPopup() {
  const canPrompt = useCanPromptInstall()
  const [open, setOpen] = useState(() => isPhone(navigator.userAgent) && !isStandalone() && !wasDismissed())

  if (!open) return null

  function dismiss() {
    try {
      sessionStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // Without storage the popup simply shows again next time.
    }
    setOpen(false)
  }

  return (
    <Sheet title={t('Installera Swolemate')} onClose={dismiss}>
      <div className="flex items-center gap-4 pb-2">
        <img src="/pwa-192x192.png" alt="" className="size-16 rounded-2xl" />
        <p className="text-muted">{t('Gratis, utan App Store. Öppnas i helskärm och ligger bland dina appar.')}</p>
      </div>
      {canPrompt ? (
        // The browser's dialog can only be opened once, so the popup is done whatever the answer is.
        <button type="button" onClick={() => void promptInstall().finally(dismiss)} className={primaryButton}>
          {t('Installera appen')}
        </button>
      ) : isIos(navigator.userAgent) ? (
        <IosSteps />
      ) : (
        <p>{t('Öppna webbläsarens meny ⋮ och välj Installera app eller Lägg till på startskärmen.')}</p>
      )}
      <button type="button" onClick={dismiss} className={secondaryButton}>
        {t('Inte nu')}
      </button>
    </Sheet>
  )
}
