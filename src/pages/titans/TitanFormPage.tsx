import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react'
import { fetchTitan, createTitan, updateTitan, titanKeys } from '../../api/titans'
import { fetchFactions } from '../../api/factions'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Slider from '../../components/ui/Slider'
import AbilityListEditor from '../../components/ui/AbilityListEditor'
import Spinner from '../../components/ui/Spinner'

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().min(1, 'Requerido'),
  class: z.enum(['ogre', 'stryder', 'atlas'], {
    errorMap: () => ({ message: 'Selecciona una clase' }),
  }),
  faction_id: z.number().nullable(),
  is_published: z.boolean(),
  durability: z.number().min(0).max(100),
  mobility: z.number().min(0).max(100),
  damage: z.number().min(0).max(100),
  abilities: z.array(z.string()),
})

type TitanFormValues = z.infer<typeof schema>

function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export default function TitanFormPage() {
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
  } = useForm<TitanFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      class: 'atlas',
      faction_id: null,
      is_published: false,
      durability: 50,
      mobility: 50,
      damage: 50,
      abilities: [],
    },
  })

  // ── Precarga en modo edición ──
  const { data: titan, isLoading: titanLoading } = useQuery({
    queryKey: titanKeys.detail(slug!),
    queryFn: () => fetchTitan(slug!),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!titan) return
    reset({
      name: titan.name,
      description: titan.description,
      class: titan.class,
      faction_id: titan.faction?.id ?? null,
      is_published: titan.is_published,
      durability: titan.stats.durability,
      mobility: titan.stats.mobility,
      damage: titan.stats.damage,
      abilities: titan.abilities.map((a) =>
        typeof a === 'string' ? a : a.name
      ),
    })
    if (titan.image_url) setPreviewUrl(titan.image_url)
  }, [titan, reset])

  // ── Facciones para el dropdown ──
  const { data: factionsData } = useQuery({
    queryKey: ['factions', 'dropdown'],
    queryFn: () => fetchFactions({}),
    staleTime: Infinity,
  })

  // ── Preview de imagen ──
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
    mutationFn: (values: TitanFormValues) => {
      const fd = new FormData()
      fd.append('name', values.name)
      fd.append('description', values.description)
      fd.append('class', values.class)
      fd.append('is_published', String(values.is_published))
      fd.append(
        'stats',
        JSON.stringify({
          durability: values.durability,
          mobility: values.mobility,
          damage: values.damage,
        })
      )
      fd.append('abilities', JSON.stringify(values.abilities.filter(Boolean)))
      if (values.faction_id !== null) fd.append('faction', String(values.faction_id))
      const file = fileInputRef.current?.files?.[0]
      if (file) fd.append('image', file)
      return isEditing ? updateTitan(slug!, fd) : createTitan(fd)
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: titanKeys.all })
      navigate(`/titans/${result.slug}`)
    },
  })

  const nameValue = watch('name')
  const isPublished = watch('is_published')

  if (isEditing && titanLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  const backTo = isEditing ? `/titans/${slug}` : '/titans'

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
              {isEditing ? 'Edit Titan' : 'New Titan'}
            </h1>
            {nameValue && (
              <p className="text-[11px] font-mono text-text-secondary mt-0.5">
                /titans/{toSlug(nameValue)}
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
            form="titan-form"
            loading={mutation.isPending}
            disabled={isEditing && !isDirty}
          >
            {isEditing ? 'Save changes' : 'Create titan'}
          </Button>
        </div>
      </div>

      {mutation.isError && (
        <div className="mb-6 text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-4 py-3">
          Error al guardar. Verifica los datos e inténtalo de nuevo.
        </div>
      )}

      <form id="titan-form" onSubmit={handleSubmit((d) => mutation.mutate(d))}>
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
                placeholder="Ion, Tone, Scorch..."
                error={errors.name?.message}
                {...register('name')}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="description"
                  className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Descripción del titan..."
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

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="class-select"
                    className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary"
                  >
                    Class
                  </label>
                  <select
                    id="class-select"
                    className={[
                      'rounded bg-surface border px-3 py-2 text-sm text-text-primary font-body',
                      'focus:outline-none focus:border-accent transition-colors duration-150 cursor-pointer',
                      errors.class ? 'border-danger' : 'border-surface-2',
                    ].join(' ')}
                    {...register('class')}
                  >
                    <option value="atlas">Atlas</option>
                    <option value="ogre">Ogre</option>
                    <option value="stryder">Stryder</option>
                  </select>
                  {errors.class && (
                    <p className="text-xs text-danger font-body">{errors.class.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="faction-select"
                    className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary"
                  >
                    Faction
                  </label>
                  <select
                    id="faction-select"
                    value={watch('faction_id') ?? ''}
                    onChange={(e) =>
                      setValue(
                        'faction_id',
                        e.target.value ? Number(e.target.value) : null,
                        { shouldDirty: true }
                      )
                    }
                    className="rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary font-body focus:outline-none focus:border-accent transition-colors duration-150 cursor-pointer"
                  >
                    <option value="">— Sin facción —</option>
                    {factionsData?.results.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-6">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Combat Stats
              </h2>
              {(['durability', 'mobility', 'damage'] as const).map((stat) => (
                <Controller
                  key={stat}
                  name={stat}
                  control={control}
                  render={({ field }) => (
                    <Slider
                      id={stat}
                      label={stat.charAt(0).toUpperCase() + stat.slice(1)}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              ))}
            </div>

            {/* Abilities */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <Controller
                name="abilities"
                control={control}
                render={({ field }) => (
                  <AbilityListEditor
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.abilities?.message}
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

            {/* Publicar */}
            <div className="bg-surface border border-surface-2 rounded-lg p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                    Published
                  </p>
                  <p className="text-[11px] font-body text-text-secondary/60 mt-1">
                    {isPublished ? 'Visible para todos' : 'Solo editores'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublished}
                  onClick={() => setValue('is_published', !isPublished, { shouldDirty: true })}
                  className={[
                    'relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0',
                    isPublished ? 'bg-accent' : 'bg-surface-2 border border-surface-2',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'absolute top-1 size-4 rounded-full bg-background shadow-sm transition-[left] duration-200',
                      isPublished ? 'left-6' : 'left-1',
                    ].join(' ')}
                  />
                </button>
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
            {isEditing ? 'Save changes' : 'Create titan'}
          </Button>
        </div>
      </form>
    </div>
  )
}
