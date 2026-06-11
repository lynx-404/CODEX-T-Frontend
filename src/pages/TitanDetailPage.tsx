import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Edit2, Trash2, User, Calendar,
  Zap, Shield, Target, Cpu, Star, Activity,
} from 'lucide-react'
import { fetchTitan, deleteTitan, titanKeys } from '../api/titans'
import { fetchRevisions, revisionKeys } from '../api/revisions'
import { useAuthStore } from '../store/authStore'
import type { TitanAbility } from '../types'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'

const ABILITY_ICONS = [Zap, Shield, Target, Cpu, Star, Activity]

function normalizeAbility(item: TitanAbility): { name: string; description: string } {
  if (typeof item === 'string') return { name: item, description: '' }
  return item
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
export default function TitanDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const canEdit = user?.role === 'editor' || user?.role === 'admin'
  const canDelete = user?.role === 'admin'

  const { data: titan, isLoading, isError } = useQuery({
    queryKey: titanKeys.detail(slug!),
    queryFn: () => fetchTitan(slug!),
    enabled: !!slug,
  })

  const { data: revisionsData } = useQuery({
    queryKey: revisionKeys.list({ entity_type: 'titan', entity_id: titan?.id }),
    queryFn: () => fetchRevisions({ entity_type: 'titan', entity_id: titan!.id }),
    enabled: !!titan?.id,
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteTitan(slug!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: titanKeys.all })
      navigate('/titans')
    },
  })

  function handleDelete() {
    if (!titan) return
    if (window.confirm(`¿Eliminar "${titan.name}"? Esta acción no se puede deshacer.`)) {
      deleteMutation.mutate()
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (isError || !titan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-danger font-mono text-sm tracking-widest">
          ERROR — TITAN NOT FOUND
        </p>
        <Link
          to="/titans"
          className="text-text-secondary hover:text-accent text-sm font-body flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={14} /> Volver a Titans
        </Link>
      </div>
    )
  }

  const isIMC = titan.faction?.name.toLowerCase().includes('imc')
  // ✅ CORREGIDO: usar directamente durability, mobility, damage
  const durability = titan.durability ?? 0
  const mobility = titan.mobility ?? 0
  const damage = titan.damage ?? 0
  const abilities = titan.abilities ?? []

  const getRoleDisplay = (role: string) => {
    const roles: Record<string, string> = {
      'assault': 'Assault',
      'arc': 'Arc',
      'ogre': 'Ogre',
      'stryder': 'Stryder'
    }
    return roles[role] || role
  }

  return (
    <div className="max-w-5xl mx-auto">

      {/* ── Hero ── */}
      <div className="relative w-full h-72 sm:h-80 overflow-hidden">
        {titan.image_url ? (
          <img
            src={titan.image_url}
            alt={titan.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-surface-2 flex items-center justify-center">
            <span className="font-display font-bold text-[140px] text-surface/30 select-none leading-none">
              {titan.name.charAt(0)}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />

        <div className="absolute top-4 left-6 z-10">
          <Link
            to="/titans"
            className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent
                       text-xs font-mono tracking-widest uppercase transition-colors duration-150
                       bg-background/50 backdrop-blur-sm px-2 py-1 rounded"
          >
            <ArrowLeft size={12} /> Titans
          </Link>
        </div>

        <div className="absolute top-4 right-6 z-10 flex gap-2 flex-wrap justify-end">
          {!titan.is_published && <Badge variant="neutral">Draft</Badge>}
          {titan.faction && (
            <Badge variant={isIMC ? 'accent' : 'success'}>
              {titan.faction.name}
            </Badge>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 px-6 pb-5 z-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-text-secondary text-[11px] font-mono tracking-[0.2em] uppercase mb-1">
              {getRoleDisplay(titan.role)} class
            </p>
            <h1 className="font-display font-bold text-5xl sm:text-6xl tracking-wide text-text-primary leading-none">
              {titan.name}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canEdit && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/titans/${slug}/edit`)}
                className="gap-1.5"
              >
                <Edit2 size={13} />
                Edit
              </Button>
            )}
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                onClick={handleDelete}
                loading={deleteMutation.isPending}
                className="gap-1.5"
              >
                <Trash2 size={13} />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="bg-surface border border-surface-2 rounded-lg p-5">
            <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-5">
              Combat Stats
            </h2>
            <div className="flex flex-col gap-5">
              {(
                [
                  { key: 'durability', label: 'Durability', value: durability },
                  { key: 'mobility', label: 'Mobility', value: mobility },
                  { key: 'damage', label: 'Damage', value: damage },
                ] as const
              ).map(({ key, label, value }) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                      {label}
                    </span>
                    <span className="text-2xl font-mono text-accent tabular-nums leading-none">
                      {value}
                    </span>
                  </div>
                  <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-[width] duration-700"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {titan.faction && (
            <Link
              to={`/factions/${titan.faction.slug}`}
              className="bg-surface border border-surface-2 rounded-lg p-4 flex items-center
                         justify-between hover:border-accent/50 transition-colors duration-150 group"
            >
              <div>
                <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest mb-1">
                  Faction
                </p>
                <p className="font-display font-semibold text-sm text-text-primary group-hover:text-accent transition-colors">
                  {titan.faction.name}
                </p>
              </div>
              <ArrowLeft size={14} className="text-text-secondary rotate-180 group-hover:text-accent transition-colors" />
            </Link>
          )}
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          {titan.description && (
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-3">
                Description
              </h2>
              <p className="text-text-primary text-sm font-body leading-relaxed">
                {titan.description}
              </p>
            </div>
          )}

          {titan.lore && (
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-3">
                Lore
              </h2>
              <p className="text-text-secondary text-sm font-body leading-relaxed italic border-l-2 border-accent/40 pl-4">
                {titan.lore}
              </p>
            </div>
          )}

          {abilities.length > 0 && (
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-4">
                Abilities
              </h2>
              <div className="flex flex-col gap-3">
                {abilities.map((item, idx) => {
                  const ability = normalizeAbility(item)
                  const Icon = ABILITY_ICONS[idx % ABILITY_ICONS.length]
                  return (
                    <div key={idx} className="flex gap-3 bg-surface-2 rounded-lg p-4">
                      <div className="mt-0.5 shrink-0 size-7 rounded bg-accent/10 border border-accent/20 flex items-center justify-center">
                        <Icon size={14} className="text-accent" strokeWidth={1.75} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-display font-semibold text-sm tracking-wide text-text-primary">
                          {ability.name}
                        </p>
                        {ability.description && (
                          <p className="text-text-secondary text-xs font-body leading-relaxed mt-1">
                            {ability.description}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Revision History ── */}
      <div className="px-6 pb-10">
        <div className="bg-surface border border-surface-2 rounded-lg p-5">
          <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-4">
            Revision History
          </h2>

          {!revisionsData || revisionsData.results.length === 0 ? (
            <p className="text-text-secondary text-xs font-mono tracking-widest py-4 text-center">
              // NO REVISIONS YET
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-surface-2">
              {revisionsData?.results?.map((rev) => (
                <div
                  key={rev.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="size-6 rounded-full bg-surface-2 flex items-center justify-center shrink-0 mt-0.5">
                      <User size={11} className="text-text-secondary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-text-primary">
                        {rev.author?.username ?? 'Unknown'}
                      </p>
                      <p className="text-xs font-body text-text-secondary mt-0.5 truncate">
                        {rev.change_summary ?? Object.keys(rev.diff).join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-text-secondary">
                    <Calendar size={11} />
                    <span className="text-[11px] font-mono whitespace-nowrap">
                      {formatDate(rev.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}