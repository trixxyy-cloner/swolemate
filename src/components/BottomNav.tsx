import { t } from '../lib/i18n.ts'

export type Tab = 'idag' | 'traning' | 'kost' | 'profil'

const tabs = [
  { id: 'idag', label: 'Idag' },
  { id: 'traning', label: 'Träning' },
  { id: 'kost', label: 'Mat' },
  { id: 'profil', label: 'Jag' },
] as const

type BottomNavProps = { tab: Tab; onTabChange: (tab: Tab) => void }

/** A floating pill with words only: four short labels say more than four icons. */
export function BottomNav({ tab, onTabChange }: BottomNavProps) {
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto flex gap-1 rounded-full bg-surface p-1.5 shadow-lg shadow-black/30">
        {tabs.map(({ id, label }) => {
          const active = id === tab
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-12 rounded-full px-4 text-[15px] ${active ? 'bg-ink font-bold text-bg' : 'font-semibold text-muted'}`}
            >
              {t(label)}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
