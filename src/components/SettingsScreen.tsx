import { useState } from 'react'
import { signOut } from '../lib/auth.ts'
import { getLanguage, storeLanguage, t, type Language } from '../lib/i18n.ts'
import { saveProfile, type Profile } from '../lib/profile.ts'
import { storeTheme, type ThemeChoice } from '../lib/theme.ts'
import { LanguagePicker } from './LanguagePicker.tsx'
import { Section } from './Section.tsx'
import { SourcesSheet } from './SourcesSheet.tsx'
import { SwitchRow } from './SwitchRow.tsx'
import { ThemePicker } from './ThemePicker.tsx'
import { ChevronRightIcon } from './icons.tsx'
import { ScreenHeader, secondaryButton } from './training/ui.tsx'

type SettingsScreenProps = { uid: string; profile: Profile; onBack: () => void }

/** Behind the gear on Profil. */
export function SettingsScreen({ uid, profile, onBack }: SettingsScreenProps) {
  const [showSources, setShowSources] = useState(false)

  function changeTheme(theme: ThemeChoice) {
    storeTheme(theme)
    saveProfile(uid, { theme })
  }

  function changeLanguage(language: Language) {
    storeLanguage(language)
    saveProfile(uid, { language })
  }

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader title={t('Profil')} onBack={onBack} />
      <h1 className="font-display text-title leading-none font-extrabold">{t('Inställningar')}</h1>

      <Section title={t('Utseende')}>
        <ThemePicker value={profile.theme} onChange={changeTheme} />
      </Section>

      <Section title={t('Språk')}>
        <LanguagePicker value={getLanguage()} onChange={changeLanguage} />
      </Section>

      <Section title={t('Träning')}>
        <SwitchRow label={t('Vilotimer efter varje set')} on={profile.restTimer} onChange={(restTimer) => saveProfile(uid, { restTimer })} />
      </Section>

      <Section title={t('Om appen')}>
        <button
          type="button"
          onClick={() => setShowSources(true)}
          className="flex min-h-14 items-center justify-between rounded-2xl bg-surface px-4 text-left"
        >
          {t('Källor för näringsdata')}
          <ChevronRightIcon className="size-5 text-muted" />
        </button>
      </Section>

      <button type="button" onClick={() => void signOut()} className={`${secondaryButton} text-plate-red`}>
        {t('Logga ut')}
      </button>

      {showSources && <SourcesSheet onClose={() => setShowSources(false)} />}
    </div>
  )
}
