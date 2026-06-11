import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, User } from 'lucide-react'
import { fetchFaction, deleteFaction, factionKeys } from '../api/factions'
import { useAuthStore } from '../store/authStore'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function FactionDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const canEdit = user?.role === 'editor' || user?.role === 'admin'
  const canDelete = user?.role === 'admin'

  const { data: faction, isLoading, isError } = useQuery({
    queryKey: factionKeys.detail(slug!),
    queryFn: () => fetchFaction(slug!),
    enabled: !!slug,
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteFaction(slug!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: factionKeys.all })
      navigate('/factions')
    },
  })

  function handleDelete() {
    if (!window.confirm(`¿Eliminar "${faction?.name}"? Esta acción no se puede deshacer.`)) return
    deleteMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (isError || !faction) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-danger font-mono text-sm">ERROR — Facción no encontrada</p>
        <Link
          to="/factions"
          className="text-text-secondary hover:text-accent text-sm font-body flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={14} /> Volver a Factions
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/factions"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent text-sm font-body transition-colors duration-150"
        >
          <ArrowLeft size={14} />
          Factions
        </Link>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/factions/${slug}/edit`)}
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

      {/* Hero banner */}
      <div className="bg-surface border border-surface-2 rounded-lg overflow-hidden mb-6">
        {faction.image_url ? (
          <img
            src={faction.image_url}
            alt={faction.name}
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-surface-2 flex items-center justify-center relative overflow-hidden">
            <span className="font-display font-bold text-9xl text-surface/50 tracking-widest select-none">
              {faction.name.charAt(0)}
            </span>
            <div className="absolute inset-0 bg-gradient-to-t from-surface/90 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-accent/20" />
          </div>
        )}

        <div className="p-6">
          <h1 className="font-display font-bold text-4xl tracking-wide text-text-primary">
            {faction.name}
          </h1>
          {faction.leader && (
            <div className="flex items-center gap-2 mt-2">
              <User size={13} className="text-text-secondary" />
              <span className="text-sm font-mono text-text-secondary">
                {faction.leader}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="bg-surface border border-surface-2 rounded-lg p-6">
          <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary mb-3">
            Descripción
          </h2>
          <p className="text-text-primary text-sm font-body leading-relaxed">
            {faction.description}
          </p>
        </div>

        {faction.lore && (
          <div className="bg-surface border border-surface-2 rounded-lg p-6">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary mb-3">
              Lore
            </h2>
            <p className="text-text-secondary text-sm font-body leading-relaxed italic border-l-2 border-accent/40 pl-4 whitespace-pre-line">
              {faction.lore}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to={`/titans?faction=${faction.id}`}
            className="bg-surface border border-surface-2 rounded-lg p-4 flex items-center justify-between
                       hover:border-accent/50 hover:bg-surface-2 transition-all duration-200 group"
          >
            <span className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary
                             group-hover:text-accent transition-colors">
              Ver Titans
            </span>
            <ArrowLeft size={14} className="text-text-secondary rotate-180 group-hover:text-accent transition-colors" />
          </Link>
          <Link
            to={`/pilots?faction=${faction.id}`}
            className="bg-surface border border-surface-2 rounded-lg p-4 flex items-center justify-between
                       hover:border-accent/50 hover:bg-surface-2 transition-all duration-200 group"
          >
            <span className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary
                             group-hover:text-accent transition-colors">
              Ver Pilots
            </span>
            <ArrowLeft size={14} className="text-text-secondary rotate-180 group-hover:text-accent transition-colors" />
          </Link>
        </div>
      </div>
    </div>
  )
}
