import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Cpu, Plus } from 'lucide-react'
import { fetchTitans, titanKeys, type TitanFilters } from '../api/titans'
import { fetchFactions } from '../api/factions'
import { useAuthStore } from '../store/authStore'
import TitanCard, { TitanCardSkeleton } from '../components/titans/TitanCard'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

const SKELETONS = Array.from({ length: 6 }, (_, i) => i)

export default function TitansPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const canCreate = user?.role === 'editor' || user?.role === 'admin'

  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState<TitanFilters>({})

  // Debounce búsqueda 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => ({ ...f, search: searchInput || undefined, page: 1 }))
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const { data, isLoading, isError } = useQuery({
    queryKey: titanKeys.list(filters),
    queryFn: () => fetchTitans(filters),
  })

  const { data: factionsData } = useQuery({
    queryKey: ['factions', 'dropdown'],
    queryFn: () => fetchFactions({}),
    staleTime: Infinity,
  })

  function handleFaction(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value
    setFilters((f) => ({ ...f, faction: val ? Number(val) : undefined, page: 1 }))
  }

  function handlePage(p: number) {
    setFilters((f) => ({ ...f, page: p }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentPage = filters.page ?? 1

  return (
    <div className="p-6 max-w-7xl mx-auto">

      {/* Barra superior */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <Cpu size={22} className="text-accent" strokeWidth={1.5} />
            <h1 className="font-display font-bold text-3xl tracking-widest uppercase text-text-primary">
              Titans
            </h1>
          </div>
          <p className="text-text-secondary text-xs font-mono tracking-widest mt-1 ml-[34px]">
            {isLoading
              ? '— — units found'
              : `${data?.count ?? 0} unit${data?.count !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {canCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/titans/new')}
            className="shrink-0 gap-1.5"
          >
            <Plus size={14} strokeWidth={2.5} />
            New Titan
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 max-w-xs">
          <Input
            placeholder="Search titan..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <select
          value={filters.faction ?? ''}
          onChange={handleFaction}
          className="rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary
                     font-body focus:outline-none focus:border-accent transition-colors duration-150
                     cursor-pointer"
        >
          <option value="">All factions</option>
          {factionsData?.results.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {/* Estados */}
      {isError && (
        <div className="text-center py-24">
          <p className="text-danger font-mono text-sm tracking-widest">
            ERROR — SIGNAL LOST
          </p>
          <p className="text-text-secondary font-mono text-xs mt-2">
            No se pudo conectar con el servidor
          </p>
        </div>
      )}

      {/* Skeleton: 6 cards mientras carga */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SKELETONS.map((i) => (
            <TitanCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Grid de results */}
      {data && !isLoading && (
        <>
          {data.results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <Cpu size={40} className="text-surface-2" strokeWidth={1} />
              <p className="font-mono text-text-secondary text-sm tracking-widest uppercase">
                // No units found
              </p>
              <p className="font-body text-text-secondary/60 text-xs">
                Ajusta los parámetros de búsqueda
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.results.map((titan) => (
                <TitanCard key={titan.id} titan={titan} />
              ))}
            </div>
          )}

          {/* Paginación */}
          {data.total_pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              {Array.from({ length: data.total_pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => handlePage(p)}
                  className={[
                    'size-8 rounded font-mono text-sm transition-colors duration-150',
                    p === currentPage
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
