import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Upload, Image as ImageIcon, Zap, Shield } from 'lucide-react'
import { fetchPilot, createPilot, updatePilot, pilotKeys } from '../../api/pilots'
import { fetchFactions } from '../../api/factions'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Slider from '../../components/ui/Slider'
import Spinner from '../../components/ui/Spinner'

const abilitySchema = z.object({
  name: z.string().min(1, 'Requerido'),
  description: z.string().min(1, 'Requerido'),
  cooldown: z.number().int().min(0).nullable(),
})

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().min(1, 'Requerido'),
  lore: z.string(),
  health: z.number().min(0).max(200),
  speed: z.number().min(0).max(100),
  anti_titan_weapon: z.string().min(1, 'Requerido'),
  faction_id: z.number().nullable(),
  tactical_ability: abilitySchema,
  passive_ability: abilitySchema,
})

type PilotFormValues = z.infer<typeof schema>

function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

interface AbilitySectionProps {
  title: string
  icon: React.ReactNode
  prefix: 'tactical_ability' | 'passive_ability'
  register: ReturnType<typeof useForm<PilotFormValues>>['register']
  errors: ReturnType<typeof useForm<PilotFormValues>>['formState']['errors']
  cooldownValue: number | null
  onCooldownChange: (v: number | null) => void
}

function AbilitySection({
  title,
  icon,
  prefix,
  register,
  errors,
  cooldownValue,
  onCooldownChange,
}: AbilitySectionProps) {
  const abilityErrors = errors[prefix]

  return (
    <div className="flex flex-col gap-4 p-4 bg-surface-2 rounded-lg border border-surface-2">
      <div className="flex items-center gap-2">
        <span className="text-accent">{icon}</span>
        <h3 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
          {title}
        </h3>
      </div>

      <Input
        label="Name"
        placeholder={`Nombre de la habilidad...`}
        error={abilityErrors?.name?.message}
        {...register(`${prefix}.name`)}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
          Description
        </label>
        <textarea
          rows={2}
          placeholder="Descripción de la habilidad..."
          className={[
            'w-full rounded bg-surface border px-3 py-2 text-sm text-text-primary font-body',
            'placeholder:text-text-secondary resize-none transition-colors duration-150',
            'focus:outline-none focus:border-accent',
            abilityErrors?.description ? 'border-danger' : 'border-surface-2',
          ].join(' ')}
          {...register(`${prefix}.description`)}
        />
        {abilityErrors?.description && (
          <p className="text-xs text-danger font-body">{abilityErrors.description.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
          Cooldown <span className="normal-case font-body tracking-normal text-text-secondary/50">(seg, opcional)</span>
        </label>
        <input
          type="number"
          min={0}
          placeholder="—"
          value={cooldownValue ?? ''}
          onChange={(e) =>
            onCooldownChange(e.target.value === '' ? null : Number(e.target.value))
          }
          className="w-28 rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary font-mono focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>
    </div>
  )
}

export default function PilotFormPage() {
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
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<PilotFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      lore: '',
      health: 100,
      speed: 60,
      anti_titan_weapon: '',
      faction_id: null,
      tactical_ability: { name: '', description: '', cooldown: null },
      passive_ability:  { name: '', description: '', cooldown: null },
    },
  })

  // ── Precarga en modo edición ──
  const { data: pilot, isLoading: pilotLoading } = useQuery({
    queryKey: pilotKeys.detail(slug!),
    queryFn: () => fetchPilot(slug!),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!pilot) return
    reset({
      name: pilot.name,
      description: pilot.description,
      lore: pilot.lore,
      health: pilot.health,
      speed: pilot.speed,
      anti_titan_weapon: pilot.anti_titan_weapon,
      faction_id: pilot.faction?.id ?? null,
      tactical_ability: {
        name: pilot.tactical_ability.name,
        description: pilot.tactical_ability.description,
        cooldown: pilot.tactical_ability.cooldown,
      },
      passive_ability: {
        name: pilot.passive_ability.name,
        description: pilot.passive_ability.description,
        cooldown: pilot.passive_ability.cooldown,
      },
    })
    if (pilot.image_url) setPreviewUrl(pilot.image_url)
  }, [pilot, reset])

  // ── Facciones ──
  const { data: factionsData } = useQuery({
    queryKey: ['factions', 'dropdown'],
    queryFn: () => fetchFactions({}),
    staleTime: Infinity,
  })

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
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Submit ──
  const mutation = useMutation({
    mutationFn: (values: PilotFormValues) => {
      const fd = new FormData()
      fd.append('name', values.name)
      fd.append('description', values.description)
      fd.append('lore', values.lore)
      fd.append('health', String(values.health))
      fd.append('speed', String(values.speed))
      fd.append('anti_titan_weapon', values.anti_titan_weapon)
      fd.append('tactical_ability', JSON.stringify(values.tactical_ability))
      fd.append('passive_ability', JSON.stringify(values.passive_ability))
      if (values.faction_id !== null) fd.append('faction', String(values.faction_id))
      const file = fileInputRef.current?.files?.[0]
      if (file) fd.append('image', file)
      return isEditing ? updatePilot(slug!, fd) : createPilot(fd)
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: pilotKeys.all })
      navigate(`/pilots/${result.slug}`)
    },
  })

  const nameValue = watch('name')

  if (isEditing && pilotLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  const backTo = isEditing ? `/pilots/${slug}` : '/pilots'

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
              {isEditing ? 'Edit Pilot' : 'New Pilot'}
            </h1>
            {nameValue && (
              <p className="text-[11px] font-mono text-text-secondary mt-0.5">
                /pilots/{toSlug(nameValue)}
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
            form="pilot-form"
            loading={mutation.isPending}
            disabled={isEditing && !isDirty}
          >
            {isEditing ? 'Save changes' : 'Create pilot'}
          </Button>
        </div>
      </div>

      {mutation.isError && (
        <div className="mb-6 text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-4 py-3">
          Error al guardar. Verifica los datos e inténtalo de nuevo.
        </div>
      )}

      <form id="pilot-form" onSubmit={handleSubmit((d) => mutation.mutate(d))}>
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
                placeholder="BT-7274, Ash, Viper..."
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
                  placeholder="Descripción del pilot..."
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
                <label htmlFor="lore" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                  Lore <span className="normal-case font-body tracking-normal text-text-secondary/50">(opcional)</span>
                </label>
                <textarea
                  id="lore"
                  rows={3}
                  placeholder="Historia del pilot..."
                  className="w-full rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary font-body placeholder:text-text-secondary resize-none transition-colors duration-150 focus:outline-none focus:border-accent"
                  {...register('lore')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  id="anti_titan_weapon"
                  label="Anti-Titan Weapon"
                  placeholder="Archer, Sidewinder..."
                  error={errors.anti_titan_weapon?.message}
                  {...register('anti_titan_weapon')}
                />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="faction-select" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                    Faction
                  </label>
                  <select
                    id="faction-select"
                    value={watch('faction_id') ?? ''}
                    onChange={(e) =>
                      setValue('faction_id', e.target.value ? Number(e.target.value) : null, { shouldDirty: true })
                    }
                    className="rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary font-body focus:outline-none focus:border-accent transition-colors duration-150 cursor-pointer"
                  >
                    <option value="">— Sin facción —</option>
                    {factionsData?.results.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-6">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Stats
              </h2>
              <Controller
                name="health"
                control={control}
                render={({ field }) => (
                  <Slider id="health" label="Health" value={field.value} onChange={field.onChange} min={0} max={200} />
                )}
              />
              <Controller
                name="speed"
                control={control}
                render={({ field }) => (
                  <Slider id="speed" label="Speed" value={field.value} onChange={field.onChange} min={0} max={100} />
                )}
              />
            </div>

            {/* Abilities */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Abilities
              </h2>

              <Controller
                name="tactical_ability.cooldown"
                control={control}
                render={({ field }) => (
                  <AbilitySection
                    title="Tactical"
                    icon={<Zap size={13} strokeWidth={1.75} />}
                    prefix="tactical_ability"
                    register={register}
                    errors={errors}
                    cooldownValue={field.value}
                    onCooldownChange={(v) => field.onChange(v)}
                  />
                )}
              />

              <Controller
                name="passive_ability.cooldown"
                control={control}
                render={({ field }) => (
                  <AbilitySection
                    title="Passive"
                    icon={<Shield size={13} strokeWidth={1.75} />}
                    prefix="passive_ability"
                    register={register}
                    errors={errors}
                    cooldownValue={field.value}
                    onCooldownChange={(v) => field.onChange(v)}
                  />
                )}
              />
            </div>
          </div>

          {/* ── Col lateral ── */}
          <div className="lg:col-span-1 flex flex-col gap-5">

            {/* Imagen */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Image
              </h2>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative w-full rounded-lg border-2 border-dashed border-surface-2
                           hover:border-accent transition-colors duration-150 overflow-hidden group"
                style={{ aspectRatio: '1 / 1' }}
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
                    <ImageIcon size={32} className="text-surface-2" strokeWidth={1} />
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
            {isEditing ? 'Save changes' : 'Create pilot'}
          </Button>
        </div>
      </form>
    </div>
  )
}
