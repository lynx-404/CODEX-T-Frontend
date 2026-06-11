import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { fetchFactions, factionKeys, type FactionFilters } from '../api/factions'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'

export default function FactionsPage() {
  const [filters, setFilters] = useState<FactionFilters>({})

  const { data, isLoading, isError } = useQuery({
    queryKey: factionKeys.list(filters),
    queryFn: () => fetchFactions(filters),
  })

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setFilters((f) => ({ ...f, search: e.target.value || undefined, page: 1 }))
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <Shield size={20} className="text-accent" strokeWidth={1.5} />
          <h1 className="font-display font-bold text-3xl tracking-widest uppercase text-text-primary">
            Factions
          </h1>
        </div>
        <p className="text-text-secondary text-sm font-body">
          Facciones en conflicto del universo Titanfall 2
        </p>
      </header>

      <div className="max-w-sm mb-6">
        <Input
          placeholder="Buscar facción..."
          onChange={handleSearch}
          className="bg-surface"
        />
      </div>

      {isLoading && (
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="text-center py-24">
          <p className="text-danger font-mono text-sm">
            ERROR — No se pudo cargar la lista de Factions
          </p>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.results.map((faction) => (
              <Link
                key={faction.id}
                to={`/factions/${faction.slug}`}
                className="group bg-surface border border-surface-2 rounded-lg overflow-hidden
                           hover:border-accent/50 transition-all duration-200"
              >
                {faction.image_url ? (
                  <img
                    src={faction.image_url}
                    alt={faction.name}
                    className="w-full h-36 object-cover"
                  />
                ) : (
                  <div className="w-full h-36 bg-surface-2 flex items-center justify-center relative overflow-hidden">
                    <span className="font-display font-bold text-7xl text-surface/60 tracking-widest select-none">
                      {faction.name.charAt(0)}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent" />
                  </div>
                )}

                <div className="p-5 flex flex-col gap-3">
                  <div>
                    <h2 className="font-display font-bold text-xl tracking-wide text-text-primary
                                   group-hover:text-accent transition-colors duration-200">
                      {faction.name}
                    </h2>
                    {faction.leader && (
                      <p className="text-xs font-mono text-text-secondary mt-0.5">
                        Líder: {faction.leader}
                      </p>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm font-body line-clamp-3">
                    {faction.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {data.results.length === 0 && (
            <div className="text-center py-24">
              <p className="text-text-secondary font-mono text-sm">// NO FACTIONS FOUND</p>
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
