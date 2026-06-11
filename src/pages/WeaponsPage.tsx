import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Crosshair } from 'lucide-react'
import { fetchWeapons, weaponKeys, type WeaponFilters } from '../api/weapons'
import type { WeaponKit } from '../types'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

const WEAPON_TYPES: { value: WeaponKit['weapon_type'] | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'assault', label: 'Assault Rifle' },
  { value: 'smg', label: 'SMG' },
  { value: 'lmg', label: 'LMG' },
  { value: 'sniper', label: 'Sniper' },
  { value: 'shotgun', label: 'Shotgun' },
  { value: 'pistol', label: 'Pistol' },
  
  { value: 'anti-titan', label: 'Anti-Titan' },
]

const weaponTypeVariant: Record<WeaponKit['weapon_type'], 'accent' | 'danger' | 'success' | 'neutral'> = {
  assault: 'accent',
  smg: 'success',
  lmg: 'danger',
  sniper: 'accent',
  shotgun: 'danger',
  pistol: 'neutral',
  grenadier: 'danger',
  'anti-titan': 'danger',
}

export default function WeaponsPage() {
  const [filters, setFilters] = useState<WeaponFilters>({})

  const { data, isLoading, isError } = useQuery({
    queryKey: weaponKeys.list(filters),
    queryFn: () => fetchWeapons(filters),
  })

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters((f) => ({ ...f, search: e.target.value || undefined, page: 1 }))
  }

  function handleWeaponType(weapon_type: WeaponKit['weapon_type'] | '') {
    setFilters((f) => ({ ...f, weapon_type: weapon_type || undefined, page: 1 }))
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <Crosshair size={20} className="text-accent" strokeWidth={1.5} />
          <h1 className="font-display font-bold text-3xl tracking-widest uppercase text-text-primary">
            Weapons
          </h1>
        </div>
        <p className="text-text-secondary text-sm font-body">
          Arsenal completo del universo Titanfall 2
        </p>
      </header>

      <div className="flex flex-col gap-3 mb-6">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Buscar arma..."
            onChange={handleSearch}
            className="bg-surface"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {WEAPON_TYPES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => handleWeaponType(value as WeaponKit['weapon_type'] | '')}
              className={[
                'px-3 py-1.5 rounded text-xs font-mono tracking-wider uppercase transition-colors duration-150',
                filters.weapon_type === value || (!filters.weapon_type && value === '')
                  ? 'bg-accent text-background font-semibold'
                  : 'bg-surface-2 text-text-secondary hover:text-text-primary',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="text-center py-24">
          <p className="text-danger font-mono text-sm">
            ERROR — No se pudo cargar la lista de Weapons
          </p>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.results.map((weapon) => (
              <Link
                key={weapon.id}
                to={`/weapons/${weapon.slug}`}
                className="group bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4
                           hover:border-accent/50 hover:bg-surface-2 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display font-bold text-lg tracking-wide text-text-primary
                                   group-hover:text-accent transition-colors duration-200 truncate">
                      {weapon.name}
                    </h2>
                    <p className="text-xs font-mono text-text-secondary mt-0.5">
                      {weapon.mods?.length ?? 0} mod{(weapon.mods?.length ?? 0) !== 1 ? 's' : ''} disponibles
                    </p>
                  </div>
                  <Badge variant={weaponTypeVariant[weapon.weapon_type]}>
                    {weapon.weapon_type}
                  </Badge>
                </div>

                <p className="text-text-secondary text-sm font-body line-clamp-2 flex-1">
                  {weapon.description}
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-2 border-t border-surface-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">DMG</span>
                    <span className="text-sm font-mono text-accent tabular-nums">{weapon.damage}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">RPM</span>
                    <span className="text-sm font-mono text-accent tabular-nums">{weapon.fire_rate}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">AMMO</span>
                    <span className="text-sm font-mono text-accent tabular-nums">{weapon.ammo_capacity}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">RLD</span>
                    <span className="text-sm font-mono text-accent tabular-nums">{weapon.reload_time}s</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {data.results.length === 0 && (
            <div className="text-center py-24">
              <p className="text-text-secondary font-mono text-sm">// NO WEAPONS FOUND</p>
            </div>
          )}

          {data.total_pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: data.total_pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters((f) => ({ ...f, page: p }))}
                  className={[
                    'size-8 rounded font-mono text-sm transition-colors duration-150',
                    filters.page === p || (!filters.page && p === 1)
                      ? 'bg-accent text-background font-semibold'
                      : 'bg-surface-2 text-text-secondary hover:text-text-primary',
                  ].join(' ')}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}