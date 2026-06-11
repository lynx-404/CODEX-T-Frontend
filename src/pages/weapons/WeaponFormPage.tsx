import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react'
import { fetchWeapon, createWeapon, updateWeapon, weaponKeys } from '../../api/weapons'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Slider from '../../components/ui/Slider'
import ModListEditor, { type ModFormItem } from '../../components/ui/ModListEditor'
import Spinner from '../../components/ui/Spinner'
import type { WeaponMod } from '../../types'

const WEAPON_TYPES = [
  'assault', 'smg', 'lmg', 'sniper', 'shotgun', 'pistol', 'grenadier', 'anti-titan',
] as const

const modSchema = z.object({
  name: z.string().min(1, 'Requerido'),
  description: z.string().min(1, 'Requerido'),
  slot: z.enum(['optic', 'barrel', 'stock', 'underbarrel', 'tactical']),
})

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().min(1, 'Requerido'),
  weapon_type: z.enum(WEAPON_TYPES),
  damage: z.number().min(0).max(200),
  fire_rate: z.number().min(0).max(1500),
  reload_time: z.number().min(0).max(30),
  ammo_capacity: z.number().min(0).max(200),
  mods: z.array(modSchema),
})

type WeaponFormValues = z.infer<typeof schema>

function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export default function WeaponFormPage() {
  const { slug } = useParams<{ slug?: string }>()
  const isEditing = !!slug
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<WeaponFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      weapon_type: 'assault',
      damage: 50,
      fire_rate: 600,
      reload_time: 2,
      ammo_capacity: 30,
      mods: [],
    },
  })

  // ── Precarga en modo edición ──
  const { data: weapon, isLoading: weaponLoading } = useQuery({
    queryKey: weaponKeys.detail(slug!),
    queryFn: () => fetchWeapon(slug!),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!weapon) return
    reset({
      name: weapon.name,
      description: weapon.description,
      weapon_type: weapon.weapon_type,
      damage: weapon.damage,
      fire_rate: weapon.fire_rate,
      reload_time: weapon.reload_time,
      ammo_capacity: weapon.ammo_capacity,
      mods: (weapon.mods || []).map((m: WeaponMod) => ({
        name: m.name,
        description: m.description,
        slot: m.slot,
      })),
    })
    if (weapon.image_url) setPreviewUrl(weapon.image_url)
  }, [weapon, reset])

  // ── Preview imagen ──
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPreviewUrl((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
  }

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // ── Submit ──
  const mutation = useMutation({
    mutationFn: (values: WeaponFormValues) => {
      const fd = new FormData()
      fd.append('name', values.name)
      fd.append('description', values.description)
      fd.append('weapon_type', values.weapon_type)
      fd.append('damage', String(values.damage))
      fd.append('fire_rate', String(values.fire_rate))
      fd.append('reload_time', String(values.reload_time))
      fd.append('ammo_capacity', String(values.ammo_capacity))
      fd.append('mods', JSON.stringify(values.mods))
      const file = fileInputRef.current?.files?.[0]
      if (file) fd.append('image', file)
      return isEditing ? updateWeapon(slug!, fd) : createWeapon(fd)
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: weaponKeys.all })
      navigate(`/weapons/${result.slug}`)
    },
  })

  const nameValue = watch('name')

  if (isEditing && weaponLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  const backTo = isEditing ? `/weapons/${slug}` : '/weapons'

  return (
    <div className="p-6 max-w-4xl mx-auto">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Link to={backTo} className="text-text-secondary hover:text-accent transition-colors duration-150">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-display font-bold text-2xl tracking-widest uppercase text-text-primary">
              {isEditing ? 'Edit Weapon' : 'New Weapon'}
            </h1>
            {nameValue && (
              <p className="text-[11px] font-mono text-text-secondary mt-0.5">
                /weapons/{toSlug(nameValue)}
              </p>
            )}
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => navigate(backTo)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            form="weapon-form"
            loading={mutation.isPending}
            disabled={isEditing && !isDirty}
          >
            {isEditing ? 'Save changes' : 'Create weapon'}
          </Button>
        </div>
      </div>

      {mutation.isError && (
        <div className="mb-6 text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-4 py-3">
          Error al guardar. Verifica los datos e inténtalo de nuevo.
        </div>
      )}

      <form id="weapon-form" onSubmit={handleSubmit((d) => mutation.mutate(d))}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Col principal ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            {/* General */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                General
              </h2>

              <Input
                id="name"
                label="Name"
                placeholder="R-201, CAR SMG, Kraber..."
                error={errors.name?.message}
                {...register('name')}
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Descripción del arma..."
                  className={[
                    'w-full rounded bg-surface border px-3 py-2 text-sm text-text-primary font-body',
                    'placeholder:text-text-secondary resize-none transition-colors duration-150',
                    'focus:outline-none focus:border-accent',
                    errors.description ? 'border-danger' : 'border-surface-2',
                  ].join(' ')}
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-xs text-danger font-body">{errors.description.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="weapon_type-select" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                  Weapon Type
                </label>
                <select
                  id="weapon_type-select"
                  className={[
                    'rounded bg-surface border px-3 py-2 text-sm text-text-primary font-body',
                    'focus:outline-none focus:border-accent transition-colors duration-150 cursor-pointer',
                    errors.weapon_type ? 'border-danger' : 'border-surface-2',
                  ].join(' ')}
                  {...register('weapon_type')}
                >
                  {WEAPON_TYPES.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1).replace('-', ' ')}
                    </option>
                  ))}
                </select>
                {errors.weapon_type && (
                  <p className="text-xs text-danger font-body">{errors.weapon_type.message}</p>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-6">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Stats
              </h2>

              <Controller
                name="damage"
                control={control}
                render={({ field }) => (
                  <Slider id="damage" label="Damage" value={field.value} onChange={field.onChange} min={0} max={200} />
                )}
              />
              <Controller
                name="fire_rate"
                control={control}
                render={({ field }) => (
                  <Slider id="fire_rate" label="Fire Rate (RPM)" value={field.value} onChange={field.onChange} min={0} max={1500} />
                )}
              />
              <Controller
                name="ammo_capacity"
                control={control}
                render={({ field }) => (
                  <Slider id="ammo_capacity" label="Ammo Capacity" value={field.value} onChange={field.onChange} min={0} max={200} />
                )}
              />

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="reload_time" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                    Reload Time
                  </label>
                  <span className="text-[11px] font-mono text-text-secondary/60">segundos</span>
                </div>
                <input
                  id="reload_time"
                  type="number"
                  step="0.1"
                  min={0}
                  max={30}
                  className={[
                    'w-32 rounded bg-surface border px-3 py-2 text-sm text-text-primary font-mono',
                    'focus:outline-none focus:border-accent transition-colors duration-150',
                    errors.reload_time ? 'border-danger' : 'border-surface-2',
                  ].join(' ')}
                  {...register('reload_time', { valueAsNumber: true })}
                />
                {errors.reload_time && (
                  <p className="text-xs text-danger font-body">{errors.reload_time.message}</p>
                )}
              </div>
            </div>

            {/* Mods */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <Controller
                name="mods"
                control={control}
                render={({ field }) => (
                  <ModListEditor
                    value={field.value as ModFormItem[]}
                    onChange={field.onChange}
                    error={errors.mods?.message}
                  />
                )}
              />
            </div>
          </div>

          {/* ── Col lateral: imagen ── */}
          <div className="lg:col-span-1 flex flex-col gap-5">
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Image
              </h2>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full rounded-lg border-2 border-dashed border-surface-2
                           hover:border-accent transition-colors duration-150 overflow-hidden group"
                style={{ aspectRatio: '16 / 9' }}
              >
                {previewUrl ? (
                  <>
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center gap-2">
                      <Upload size={18} className="text-text-primary" />
                      <span className="text-text-primary text-xs font-mono">Cambiar</span>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
                    <ImageIcon size={28} className="text-surface-2" strokeWidth={1} />
                    <p className="text-text-secondary text-xs font-mono text-center tracking-wider">
                      Click para subir
                    </p>
                    <p className="text-text-secondary/50 text-[10px] font-body">
                      JPG · PNG · WEBP
                    </p>
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>

            {/* Resumen de stats */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary mb-4">
                Summary
              </h2>
              <div className="grid grid-cols-2 gap-y-3 gap-x-2">
                {(
                  [
                    { label: 'DMG',  key: 'damage' as const },
                    { label: 'RPM',  key: 'fire_rate' as const },
                    { label: 'AMMO', key: 'ammo_capacity' as const },
                    { label: 'RLD',  key: 'reload_time' as const },
                  ] as const
                ).map(({ label, key }) => (
                  <div key={key} className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
                      {label}
                    </span>
                    <span className="text-xl font-mono text-accent tabular-nums leading-none">
                      {watch(key)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Botones móvil */}
        <div className="mt-6 flex justify-end gap-2 lg:hidden">
          <Button variant="ghost" size="md" type="button" onClick={() => navigate(backTo)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            type="submit"
            loading={mutation.isPending}
            disabled={isEditing && !isDirty}
          >
            {isEditing ? 'Save changes' : 'Create weapon'}
          </Button>
        </div>
      </form>
    </div>
  )
}