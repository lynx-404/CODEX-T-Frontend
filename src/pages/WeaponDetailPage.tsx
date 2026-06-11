import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, Settings } from 'lucide-react'
import { fetchWeapon, deleteWeapon, weaponKeys } from '../api/weapons'
import { useAuthStore } from '../store/authStore'
import type { WeaponMod } from '../types'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import StatBar from '../components/ui/StatBar'

const weaponTypeVariant = {
  assault: 'accent',
  smg: 'success',
  lmg: 'danger',
  sniper: 'accent',
  shotgun: 'danger',
  pistol: 'neutral',
  grenadier: 'danger',
  'anti-titan': 'danger',
} as const

const slotVariant: Record<WeaponMod['slot'], 'accent' | 'success' | 'danger' | 'neutral'> = {
  optic: 'accent',
  barrel: 'neutral',
  stock: 'neutral',
  underbarrel: 'success',
  tactical: 'danger',
}

export default function WeaponDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)

  const canEdit = user?.role === 'editor' || user?.role === 'admin'
  const canDelete = user?.role === 'admin'

  const { data: weapon, isLoading, isError } = useQuery({
    queryKey: weaponKeys.detail(slug!),
    queryFn: () => fetchWeapon(slug!),
    enabled: !!slug,
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteWeapon(slug!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weaponKeys.all })
      navigate('/weapons')
    },
  })

  function handleDelete() {
    if (!window.confirm(`¿Eliminar "${weapon?.name}"? Esta acción no se puede deshacer.`)) return
    deleteMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  const mods = weapon?.mods ?? []

  if (isError || !weapon) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-danger font-mono text-sm">ERROR — Weapon no encontrada</p>
        <Link
          to="/weapons"
          className="text-text-secondary hover:text-accent text-sm font-body flex items-center gap-2 transition-colors"
        >
          <ArrowLeft size={14} /> Volver a Weapons
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/weapons"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-accent text-sm font-body transition-colors duration-150"
        >
          <ArrowLeft size={14} />
          Weapons
        </Link>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/weapons/${slug}/edit`)}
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
            {weapon.image_url ? (
              <img
                src={weapon.image_url}
                alt={weapon.name}
                className="w-full aspect-video object-cover"
              />
            ) : (
              <div className="w-full aspect-video bg-surface-2 flex items-center justify-center">
                <span className="font-display font-bold text-5xl text-surface tracking-widest">
                  {weapon.name.charAt(0)}
                </span>
              </div>
            )}
            <div className="p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h1 className="font-display font-bold text-2xl tracking-wide text-text-primary leading-tight">
                  {weapon.name}
                </h1>
                <Badge variant={weaponTypeVariant[weapon.weapon_type]}>
                  {weapon.weapon_type}
                </Badge>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-surface-2 rounded-lg p-4 flex flex-col gap-4">
            <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary">
              Stats
            </h2>
            <StatBar label="Damage" value={weapon.damage} max={200} />
            <StatBar label="Fire Rate" value={weapon.fire_rate} max={1500} />
            <StatBar label="Ammo" value={weapon.ammo_capacity} max={200} />

            <div className="pt-2 border-t border-surface-2 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
                  Ammo Cap.
                </span>
                <span className="text-lg font-mono text-accent tabular-nums">
                  {weapon.ammo_capacity}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
                  Reload
                </span>
                <span className="text-lg font-mono text-accent tabular-nums">
                  {weapon.reload_time}s
                </span>
              </div>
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
              {weapon.description}
            </p>
          </div>

          {mods.length > 0 && (
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Settings size={14} className="text-text-secondary" />
                <h2 className="font-display font-semibold text-sm tracking-widest uppercase text-text-secondary">
                  Mods ({mods.length})
                </h2>
              </div>

              <div className="flex flex-col gap-3">
                {mods.map((mod) => (
                  <div
                    key={mod.id}
                    className="bg-surface-2 rounded-lg p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-semibold text-sm tracking-wide text-text-primary">
                        {mod.name}
                      </span>
                      <Badge variant={slotVariant[mod.slot]}>{mod.slot}</Badge>
                    </div>
                    <p className="text-text-secondary text-xs font-body leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}