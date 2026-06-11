import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react'
import { fetchFaction, createFaction, updateFaction, factionKeys } from '../../api/factions'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

const schema = z.object({
  name: z.string().min(1, 'Requerido').max(100, 'Máximo 100 caracteres'),
  description: z.string().min(1, 'Requerido'),
  lore: z.string(),
  leader: z.string(),
})

type FactionFormValues = z.infer<typeof schema>

function toSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export default function FactionFormPage() {
  const { slug } = useParams<{ slug?: string }>()
  const isEditing = !!slug
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<FactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      lore: '',
      leader: '',
    },
  })

  // ── Precarga en modo edición ──
  const { data: faction, isLoading: factionLoading } = useQuery({
    queryKey: factionKeys.detail(slug!),
    queryFn: () => fetchFaction(slug!),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!faction) return
    reset({
      name: faction.name,
      description: faction.description,
      lore: faction.lore,
      leader: faction.leader ?? '',
    })
    if (faction.image_url) setPreviewUrl(faction.image_url)
  }, [faction, reset])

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
    mutationFn: (values: FactionFormValues) => {
      const fd = new FormData()
      fd.append('name', values.name)
      fd.append('description', values.description)
      fd.append('lore', values.lore)
      fd.append('leader', values.leader)
      const file = fileInputRef.current?.files?.[0]
      if (file) fd.append('image', file)
      return isEditing ? updateFaction(slug!, fd) : createFaction(fd)
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: factionKeys.all })
      navigate(`/factions/${result.slug}`)
    },
  })

  const nameValue = watch('name')

  if (isEditing && factionLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    )
  }

  const backTo = isEditing ? `/factions/${slug}` : '/factions'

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
              {isEditing ? 'Edit Faction' : 'New Faction'}
            </h1>
            {nameValue && (
              <p className="text-[11px] font-mono text-text-secondary mt-0.5">
                /factions/{toSlug(nameValue)}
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
            form="faction-form"
            loading={mutation.isPending}
            disabled={isEditing && !isDirty}
          >
            {isEditing ? 'Save changes' : 'Create faction'}
          </Button>
        </div>
      </div>

      {mutation.isError && (
        <div className="mb-6 text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-4 py-3">
          Error al guardar. Verifica los datos e inténtalo de nuevo.
        </div>
      )}

      <form id="faction-form" onSubmit={handleSubmit((d) => mutation.mutate(d))}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Col principal ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-5">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                General
              </h2>

              <Input
                id="name"
                label="Name"
                placeholder="IMC, Militia, SRS..."
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                id="leader"
                label={
                  <span>
                    Leader{' '}
                    <span className="normal-case font-body tracking-normal text-text-secondary/50">
                      (opcional)
                    </span>
                  </span> as unknown as string
                }
                placeholder="Nombre del líder..."
                {...register('leader')}
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Descripción de la facción..."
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
                  Lore{' '}
                  <span className="normal-case font-body tracking-normal text-text-secondary/50">
                    (opcional)
                  </span>
                </label>
                <textarea
                  id="lore"
                  rows={5}
                  placeholder="Historia e ideología de la facción..."
                  className="w-full rounded bg-surface border border-surface-2 px-3 py-2 text-sm text-text-primary font-body placeholder:text-text-secondary resize-none transition-colors duration-150 focus:outline-none focus:border-accent"
                  {...register('lore')}
                />
              </div>
            </div>
          </div>

          {/* ── Col lateral: imagen ── */}
          <div className="lg:col-span-1 flex flex-col gap-5">
            <div className="bg-surface border border-surface-2 rounded-lg p-5 flex flex-col gap-4">
              <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
                Banner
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
              <p className="text-[10px] font-body text-text-secondary/50 text-center">
                Recomendado 16:9 — aparece como banner en el detalle
              </p>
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
            {isEditing ? 'Save changes' : 'Create faction'}
          </Button>
        </div>
      </form>
    </div>
  )
}
