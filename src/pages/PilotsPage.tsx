import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { User } from 'lucide-react'
import { fetchPilots, pilotKeys, type PilotFilters } from '../api/pilots'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'
import StatBar from '../components/ui/StatBar'

export default function PilotsPage() {
  const [filters, setFilters] = useState<PilotFilters>({})

  const { data, isLoading, isError } = useQuery({
    queryKey: pilotKeys.list(filters),
    queryFn: () => fetchPilots(filters),
  })

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters((f) => ({ ...f, search: e.target.value || undefined, page: 1 }))
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <User size={20} className="text-accent" strokeWidth={1.5} />
          <h1 className="font-display font-bold text-3xl tracking-widest uppercase text-text-primary">
            Pilots
          </h1>
        </div>
        <p className="text-text-secondary text-sm font-body">
          Operadores de combate del universo Titanfall 2
        </p>
      </header>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Buscar pilot..."
            onChange={handleSearch}
            className="bg-surface"
          />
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
            ERROR — No se pudo cargar la lista de Pilots
          </p>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.results.map((pilot) => (
              <Link
                key={pilot.id}
                to={`/pilots/${pilot.slug}`}
                className="group bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4
                           hover:border-accent/50 hover:bg-surface-2 transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  {pilot.image_url ? (
                    <img
                      src={pilot.image_url}
                      alt={pilot.name}
                      className="size-14 rounded object-cover bg-surface-2 shrink-0"
                    />
                  ) : (
                    <div className="size-14 rounded bg-surface-2 flex items-center justify-center shrink-0">
                      <span className="font-display font-bold text-xl text-text-secondary">
                        {pilot.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display font-bold text-lg tracking-wide text-text-primary
                                   group-hover:text-accent transition-colors duration-200 truncate">
                      {pilot.name}
                    </h2>
                    {pilot.faction && (
                      <p className="text-xs font-mono text-text-secondary mt-0.5 truncate">
                        {pilot.faction.name}
                      </p>
                    )}
                    <p className="text-xs font-mono text-accent/70 mt-1 truncate">
                      {pilot.anti_titan_weapon}
                    </p>
                  </div>
                </div>

                <p className="text-text-secondary text-sm font-body line-clamp-2 flex-1">
                  {pilot.description}
                </p>

                <div className="flex flex-col gap-2 pt-2 border-t border-surface-2">
                  <StatBar label="HP" value={pilot.health} max={200} />
                  <StatBar label="Speed" value={pilot.speed} max={100} />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest w-16">
                      Tactical
                    </span>
                    <span className="text-xs font-body text-text-primary truncate">
                      {pilot.tactical_ability?.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest w-16">
                      Passive
                    </span>
                    <span className="text-xs font-body text-text-primary truncate">
                      {pilot.passive_ability?.name}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {data.results.length === 0 && (
            <div className="text-center py-24">
              <p className="text-text-secondary font-mono text-sm">// NO PILOTS FOUND</p>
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
