import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, LogOut, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const ROLE_COLOR = {
  admin: 'text-danger',
  editor: 'text-accent',
  viewer: 'text-text-secondary',
}

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleLogout() {
    setOpen(false)
    logout()
    navigate('/login')
  }

  function handleProfile() {
    setOpen(false)
    navigate('/profile')
  }

  const initials = user?.username.slice(0, 2).toUpperCase() ?? '??'

  return (
    <header className="h-14 bg-surface border-b border-surface-2 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <span className="font-display font-bold text-xl tracking-[0.2em] text-accent uppercase">
          CODEX
        </span>
        <span className="text-text-secondary text-xs font-mono tracking-widest">
          // TITANFALL-2
        </span>
      </div>

      {user && (
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded px-2 py-1 hover:bg-surface-2 transition-colors duration-150"
          >
            {/* Avatar */}
            <div className="size-7 rounded-full overflow-hidden border border-surface-2 shrink-0">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-surface-2 flex items-center justify-center">
                  <span className="text-[10px] font-display font-bold text-text-secondary tracking-wider">
                    {initials}
                  </span>
                </div>
              )}
            </div>

            <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
              <span className="text-xs font-mono text-text-primary">{user.username}</span>
              <span className={`text-[10px] font-mono uppercase tracking-widest ${ROLE_COLOR[user.role]}`}>
                {user.role}
              </span>
            </div>

            <ChevronDown
              size={12}
              className={`text-text-secondary transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
            />
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1 w-44 bg-surface border border-surface-2 rounded-lg shadow-lg overflow-hidden z-50">
              <button
                onClick={handleProfile}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-text-secondary
                           hover:bg-surface-2 hover:text-text-primary transition-colors duration-100 text-left"
              >
                <User size={13} />
                Mi perfil
              </button>
              <div className="h-px bg-surface-2" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-body text-text-secondary
                           hover:bg-danger/10 hover:text-danger transition-colors duration-100 text-left"
              >
                <LogOut size={13} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
