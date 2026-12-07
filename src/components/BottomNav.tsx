import { t } from '../lib/i18n.ts'
import { ChartIcon, DumbbellIcon, ForkIcon, PersonIcon } from './icons.tsx'

export type Tab = 'traning' | 'kost' | 'oversikt' | 'profil'

const tabs = [
  { id: 'traning', label: 'Träning', Icon: DumbbellIcon },
  { id: 'kost', label: 'Kost', Icon: ForkIcon },
  { id: 'oversikt', label: 'Översikt', Icon: ChartIcon },
  { id: 'profil', label: 'Profil', Icon: PersonIcon },
] as const

type BottomNavProps = { tab: Tab; onTabChange: (tab: Tab) => void }

export function BottomNav({ tab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map(({ id, label, Icon }) => {
          const active = id === tab
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 text-nav ${active ? 'font-semibold text-link' : 'font-medium text-muted'}`}
            >
              <Icon />
              {t(label)}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
