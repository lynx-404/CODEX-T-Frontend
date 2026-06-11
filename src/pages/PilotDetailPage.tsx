import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, Zap, Shield, Target } from 'lucide-react'
import { fetchPilot, deletePilot, pilotKeys } from '../api/pilots'
import { useAuthStore } from '../store/authStore'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import StatBar from '../components/ui/StatBar'

export default function PilotDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const canEdit = user?.role === 'editor' || user?.role === 'admin'
  const canDelete = user?.role === 'admin'

  const { data: pilot, isLoading, isError } = useQuery({
    queryKey: pilotKeys.detail(slug!),
    queryFn: () => fetchPilot(slug!),
    enabled: !!slug,
  })

  const deleteMutation = useMutation({
    mutationFn: () => deletePilot(slug!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pilotKeys.all })
      navigate('/pilots')
    },
  })

  function handleDelete() {
    if (!window.confirm(`¿Eliminar "${pilot?.name}"? Esta acción no se puede deshacer.`)) return
    deleteMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (isError || !pilot) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-danger font-mono text-sm">ERROR — Pilot no encontrado</p>
        <Link
          to="/pilots"
          className="text-text-secondary hover:text-accent text-sm font-body flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={14} /> Volver a Pilots
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/pilots"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent text-sm font-body transition-colors duration-150"
        >
          <ArrowLeft size={14} />
          Pilots
        </Link>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/pilots/${slug}/edit`)}
            >
              <Edit2 size={13} className="mr-1" />
              Edit
            </Button>
          )}
          {canDelete && (
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              loading={deleteMutation.isPending}
            >
              <Trash2 size={13} className="mr-1" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="bg-surface border border-surface-2 rounded-lg overflow-hidden">
            {pilot.image_url ? (
              <img
                src={pilot.image_url}
                alt={pilot.name}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <div className="w-full aspect-square bg-surface-2 flex items-center justify-center">
                <span className="font-display font-bold text-6xl text-surface tracking-widest">
                  {pilot.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="p-4 flex flex-col gap-2">
              <h1 className="font-display font-bold text-2xl tracking-wide text-text-primary">
                {pilot.name}
              </h1>
              {pilot.faction && (
                <Link
                  to={`/factions/${pilot.faction.slug}`}
                  className="text-xs font-mono text-text-secondary hover:text-accent transition-colors"
                >
                  {pilot.faction.name}
                </Link>
              )}
            </div>
          </div>

          <div className="bg-surface border border-surface-2 rounded-lg p-4 flex flex-col gap-3">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary">
              Stats
            </h2>
            <StatBar label="HP" value={pilot.health} max={200} />
            <StatBar label="Speed" value={pilot.speed} max={100} />
          </div>

          <div className="bg-surface border border-surface-2 rounded-lg p-4 flex flex-col gap-2">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary mb-1">
              Anti-Titan
            </h2>
            <div className="flex items-center gap-2">
              <Target size={14} className="text-accent shrink-0" />
              <span className="text-sm font-body text-text-primary">{pilot.anti_titan_weapon}</span>
            </div>
          </div>
        </div>

        {/* Panel derecho */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-surface border border-surface-2 rounded-lg p-5">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary mb-3">
              Descripción
            </h2>
            <p className="text-text-primary text-sm font-body leading-relaxed">
              {pilot.description}
            </p>
          </div>

          {pilot.lore && (
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary mb-3">
                Lore
              </h2>
              <p className="text-text-secondary text-sm font-body leading-relaxed italic border-l-2 border-accent/40 pl-4">
                {pilot.lore}
              </p>
            </div>
          )}

          <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary">
              Habilidades
            </h2>

            <div className="bg-surface-2 rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Zap size={13} className="text-accent" />
                  <span className="font-display font-semibold text-sm tracking-wide text-text-primary">
                    {pilot.tactical_ability?.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {pilot.tactical_ability?.cooldown != null && (
                    <span className="text-xs font-mono text-text-secondary">
                      {pilot.tactical_ability.cooldown}s
                    </span>
                  )}
                  <Badge variant="accent">Tactical</Badge>
                </div>
              </div>
              <p className="text-text-secondary text-xs font-body leading-relaxed">
                {pilot.tactical_ability?.description}
              </p>
            </div>

            <div className="bg-surface-2 rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Shield size={13} className="text-success" />
                  <span className="font-display font-semibold text-sm tracking-wide text-text-primary">
                    {pilot.passive_ability?.name}
                  </span>
                </div>
                <Badge variant="success">Passive</Badge>
              </div>
              <p className="text-text-secondary text-xs font-body leading-relaxed">
                {pilot.passive_ability?.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
