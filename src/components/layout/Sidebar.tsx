import { NavLink } from 'react-router-dom'
import { Cpu, User, Crosshair, Shield, Clock } from 'lucide-react'

const navItems = [
  { to: '/titans', label: 'Titans', icon: Cpu },
  { to: '/pilots', label: 'Pilots', icon: User },
  { to: '/weapons', label: 'Weapons', icon: Crosshair },
  { to: '/factions', label: 'Factions', icon: Shield },
  { to: '/revisions', label: 'Revisions', icon: Clock },
]

export default function Sidebar() {
  return (
    <aside className="w-56 bg-surface border-r border-surface-2 flex flex-col shrink-0">
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded text-sm font-body transition-colors duration-150',
                isActive
                  ? 'bg-accent/10 text-accent border-l-2 border-accent pl-[10px]'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-2 border-l-2 border-transparent pl-[10px]',
              ].join(' ')
            }
          >
            <Icon size={15} strokeWidth={1.75} />
            <span className="tracking-wide">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-surface-2">
        <p className="text-[10px] font-mono text-text-secondary tracking-widest uppercase">
          CODEX-T v0.1.0
        </p>
      </div>
    </aside>
  )
}
