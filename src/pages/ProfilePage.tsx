import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Upload, LogOut, ShieldCheck, Eye, Edit2 } from 'lucide-react'
import { updateMe } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'

const schema = z.object({
  bio: z.string().max(300, 'Máximo 300 caracteres'),
})

type ProfileFormValues = z.infer<typeof schema>

const ROLE_VARIANT = {
  admin: 'danger',
  editor: 'accent',
  viewer: 'neutral',
} as const

const ROLE_ICON = {
  admin: ShieldCheck,
  editor: Edit2,
  viewer: Eye,
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, logout, setUser } = useAuthStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.avatar_url ?? null)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { bio: user?.bio ?? '' },
  })

  useEffect(() => {
    reset({ bio: user?.bio ?? '' })
    setPreviewUrl(user?.avatar_url ?? null)
  }, [user, reset])

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPreviewUrl((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
  }

  const mutation = useMutation({
    mutationFn: (values: ProfileFormValues) => {
      const fd = new FormData()
      fd.append('bio', values.bio)
      const file = fileInputRef.current?.files?.[0]
      if (file) fd.append('avatar', file)
      return updateMe(fd)
    },
    onSuccess: (updated) => {
      setUser(updated)
      reset({ bio: updated.bio ?? '' })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    },
  })

  function handleLogout() {
    logout()
    navigate('/login')
  }

  if (!user) return null

  const RoleIcon = ROLE_ICON[user.role]
  const initials = user.username.slice(0, 2).toUpperCase()

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display font-bold text-2xl tracking-widest uppercase text-text-primary">
          Profile
        </h1>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut size={13} className="mr-1" />
          Cerrar sesión
        </Button>
      </div>

      {/* Avatar + info */}
      <div className="bg-surface border border-surface-2 rounded-lg p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-6">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="relative shrink-0 size-24 rounded-full overflow-hidden border-2 border-surface-2
                     hover:border-accent transition-colors duration-150 group"
        >
          {previewUrl ? (
            <img src={previewUrl} alt={user.username} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-surface-2 flex items-center justify-center">
              <span className="font-display font-bold text-3xl text-text-secondary tracking-wider">
                {initials}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100
                          transition-opacity duration-150 flex items-center justify-center">
            <Upload size={16} className="text-text-primary" />
          </div>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleImageChange}
        />

        <div className="flex flex-col gap-2 text-center sm:text-left">
          <p className="font-display font-bold text-2xl tracking-wide text-text-primary">
            {user.username}
          </p>
          <p className="text-sm font-body text-text-secondary">{user.email}</p>
          <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
            <RoleIcon size={13} className="text-text-secondary" />
            <Badge variant={ROLE_VARIANT[user.role]}>
              {user.role}
            </Badge>
          </div>
          <p className="text-[10px] font-mono text-text-secondary/40 mt-1 uppercase tracking-widest">
            Miembro desde {new Intl.DateTimeFormat('es', { month: 'short', year: 'numeric' }).format(new Date(user.created_at))}
          </p>
        </div>
      </div>

      {/* Edit form */}
      <form
        onSubmit={handleSubmit((d) => mutation.mutate(d))}
        className="bg-surface border border-surface-2 rounded-lg p-6 flex flex-col gap-5"
      >
        <h2 className="font-display font-semibold text-xs tracking-[0.2em] uppercase text-text-secondary">
          Editar perfil
        </h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
            Bio{' '}
            <span className="normal-case font-body tracking-normal text-text-secondary/50">(opcional)</span>
          </label>
          <textarea
            id="bio"
            rows={3}
            placeholder="Cuéntanos algo sobre ti..."
            className={[
              'w-full rounded bg-surface border px-3 py-2 text-sm text-text-primary font-body',
              'placeholder:text-text-secondary resize-none transition-colors duration-150',
              'focus:outline-none focus:border-accent',
              errors.bio ? 'border-danger' : 'border-surface-2',
            ].join(' ')}
            {...register('bio')}
          />
          {errors.bio && (
            <p className="text-xs text-danger font-body">{errors.bio.message}</p>
          )}
        </div>

        {mutation.isError && (
          <p className="text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-4 py-3">
            Error al guardar. Inténtalo de nuevo.
          </p>
        )}

        {saved && (
          <p className="text-xs text-success font-mono bg-success/10 border border-success/30 rounded px-4 py-3">
            // PERFIL ACTUALIZADO
          </p>
        )}

        <div className="flex justify-end">
          <Button
            variant="primary"
            size="sm"
            type="submit"
            loading={mutation.isPending}
            disabled={!isDirty && !fileInputRef.current?.files?.length}
          >
            Guardar cambios
          </Button>
        </div>
      </form>
    </div>
  )
}
