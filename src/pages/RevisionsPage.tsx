import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Clock, User } from 'lucide-react'
import { fetchRevisions, revisionKeys, type RevisionFilters } from '../api/revisions'
import type { Revision } from '../types'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

const ENTITY_TYPES: { value: Revision['entity_type'] | ''; label: string }[] = [
  { value: '', label: 'Todos' },
  { value: 'titan', label: 'Titan' },
  { value: 'pilot', label: 'Pilot' },
  { value: 'weapon_kit', label: 'Weapon' },
  { value: 'faction', label: 'Faction' },
]

const entityTypeBadge: Record<Revision['entity_type'], 'accent' | 'success' | 'danger' | 'neutral'> = {
  titan: 'accent',
  pilot: 'success',
  weapon_kit: 'danger',
  faction: 'neutral',
}

const entityTypeLabel: Record<Revision['entity_type'], string> = {
  titan: 'Titan',
  pilot: 'Pilot',
  weapon_kit: 'Weapon',
  faction: 'Faction',
}

const entityTypePath: Record<Revision['entity_type'], string> = {
  titan: 'titans',
  pilot: 'pilots',
  weapon_kit: 'weapons',
  faction: 'factions',
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return 'Fecha desconocida'
  const date = new Date(iso)
  if (isNaN(date.getTime())) return 'Fecha inválida'
  return new Intl.DateTimeFormat('es', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function DiffEntry({ field, value }: { field: string; value: { old: unknown; new: unknown } }) {
  return (
    <div className="grid grid-cols-[minmax(80px,auto)_1fr_1fr] gap-2 items-start text-xs font-mono py-1.5 border-b border-surface-2 last:border-0">
      <span className="text-text-secondary uppercase tracking-wider truncate">{field}</span>
      <span className="text-danger/90 line-through truncate" title={String(value.old)}>
        {String(value.old)}
      </span>
      <span className="text-success truncate" title={String(value.new)}>
        {String(value.new)}
      </span>
    </div>
  )
}

export default function RevisionsPage() {
  const [filters, setFilters] = useState<RevisionFilters>({})
  const [expanded, setExpanded] = useState<number | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: revisionKeys.list(filters),
    queryFn: () => fetchRevisions(filters),
  })

  function handleEntityType(type: Revision['entity_type'] | '') {
    setFilters((f) => ({ ...f, entity_type: type || undefined, page: 1 }))
    setExpanded(null)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <Clock size={20} className="text-accent" strokeWidth={1.5} />
          <h1 className="font-display font-bold text-3xl tracking-widest uppercase text-text-primary">
            Revisions
          </h1>
        </div>
        <p className="text-text-secondary text-sm font-body">
          Historial de cambios en la wiki
        </p>
      </header>

      <div className="flex flex-wrap gap-1 mb-6">
        {ENTITY_TYPES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => handleEntityType(value as Revision['entity_type'] | '')}
            className={[
              'px-3 py-1.5 rounded text-xs font-mono tracking-wider uppercase transition-colors duration-150',
              filters.entity_type === value || (!filters.entity_type && value === '')
                ? 'bg-accent text-background font-semibold'
                : 'bg-surface-2 text-text-secondary hover:text-text-primary',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="text-center py-24">
          <p className="text-danger font-mono text-sm">
            ERROR — No se pudo cargar el historial de revisiones
          </p>
        </div>
      )}

      {data && (
        <>
          {data.results.length === 0 && (
            <div className="text-center py-24">
              <p className="text-text-secondary font-mono text-sm">// NO REVISIONS FOUND</p>
            </div>
          )}

          <div className="relative flex flex-col">
            {/* línea de timeline */}
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-surface-2" />

            {data.results.map((revision) => {
              const diffEntries = revision.diff ? Object.entries(revision.diff) : []
              const isOpen = expanded === revision.id

              return (
                <div key={revision.id} className="flex gap-4 pb-4">
                  {/* dot */}
                  <div className="mt-[18px] size-[15px] rounded-full bg-surface border-2 border-surface-2 shrink-0 z-10" />

                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => setExpanded(isOpen ? null : revision.id)}
                      className="w-full text-left bg-surface border border-surface-2 rounded-lg p-4
                                 hover:border-accent/40 transition-all duration-200 group"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={entityTypeBadge[revision.entity_type]}>
                            {entityTypeLabel[revision.entity_type]}
                          </Badge>
                          <Link
                            to={`/${entityTypePath[revision.entity_type]}/${revision.entity_id}`}  // igual pero revisa que entity_id exista
                            onClick={(e) => e.stopPropagation()}
                            className="font-display font-semibold text-sm tracking-wide text-text-primary
                                       hover:text-accent transition-colors"
                          >
                            {revision.entity_name}
                          </Link>
                          <span className="text-xs font-mono text-text-secondary">
                            {diffEntries.length} campo{diffEntries.length !== 1 ? 's' : ''} modificado{diffEntries.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-text-secondary whitespace-nowrap">
                          {formatDate(revision.created_at)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 mt-2">
                        <User size={11} className="text-text-secondary" />
                        <span className="text-xs font-mono text-text-secondary">
                          {typeof revision.author === 'string' ? revision.author : revision.author?.username || 'Unknown'}
                        </span>
                        <span className="text-text-secondary/40 font-mono text-xs ml-auto group-hover:text-accent transition-colors">
                          {isOpen ? '−' : '+'}
                        </span>
                      </div>
                    </button>

                    {isOpen && diffEntries.length > 0 && (
                      <div className="mt-1 bg-surface-2 border border-surface-2 rounded-lg p-4">
                        <div className="grid grid-cols-[minmax(80px,auto)_1fr_1fr] gap-2 mb-2">
                          <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">Campo</span>
                          <span className="text-[10px] font-mono text-danger/70 uppercase tracking-widest">Anterior</span>
                          <span className="text-[10px] font-mono text-success/70 uppercase tracking-widest">Nuevo</span>
                        </div>
                        {diffEntries.map(([field, value]) => (
                          <DiffEntry key={field} field={field} value={value} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {data.total_pages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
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
