import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import TitanIcon from '../components/ui/TitanIcon'

const schema = z
  .object({
    username: z
      .string()
      .min(3, 'Mínimo 3 caracteres')
      .max(30, 'Máximo 30 caracteres')
      .regex(/^\w+$/, 'Solo letras, números y guión bajo'),
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    password_confirm: z.string().min(1, 'Campo requerido'),
  })
  .refine((d) => d.password === d.password_confirm, {
    message: 'Las contraseñas no coinciden',
    path: ['password_confirm'],
  })

type FormData = z.infer<typeof schema>

function getServerError(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const res = (error as { response?: { data?: unknown } }).response
    const data = res?.data
    if (data && typeof data === 'object') {
      const first = Object.values(data as Record<string, string[]>)[0]
      if (Array.isArray(first) && first.length > 0) return first[0]
    }
    if (typeof data === 'string') return data
  }
  return 'Error al crear la cuenta. Intenta de nuevo.'
}

export default function RegisterPage() {
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (data: FormData) =>
      client.post('/auth/register/', {
        username: data.username,
        email: data.email,
        password: data.password,
        password2: data.password_confirm,
      }),
    onSuccess: () => {
      navigate('/login', { state: { registered: true }, replace: true })
    },
  })

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center px-4 overflow-hidden">

      {/* Grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(245,166,35,0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245,166,35,0.045) 1px, transparent 1px)
          `,
          backgroundSize: '44px 44px',
        }}
      />

      {/* Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 3px,
            rgba(0,0,0,0.07) 3px,
            rgba(0,0,0,0.07) 4px
          )`,
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 30%, rgba(0,0,0,0.65) 100%)',
        }}
      />

      <div className="w-full max-w-sm relative z-10">

        {/* Logo */}
        <div className="mb-10 flex flex-col items-center gap-4">
          <div className="relative">
            <TitanIcon className="size-16 text-accent" />
            <div
              className="absolute inset-0 -z-10 rounded-full blur-2xl"
              style={{ background: 'rgba(245,166,35,0.18)' }}
            />
          </div>
          <div className="text-center">
            <h1 className="font-display font-bold text-4xl tracking-[0.25em] text-accent uppercase">
              CODEX-T
            </h1>
            <p className="text-text-secondary text-xs font-mono tracking-widest mt-1">
              // TITANFALL-2 WIKI
            </p>
          </div>
        </div>

        {/* Formulario */}
        <form
          onSubmit={handleSubmit((d) => mutate(d))}
          className="bg-surface/90 backdrop-blur-sm border border-surface-2 rounded-lg p-8 flex flex-col gap-5"
          style={{
            boxShadow:
              '0 0 48px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(245,166,35,0.06)',
          }}
        >
          <h2 className="font-display text-lg font-semibold tracking-widest uppercase text-text-primary">
            Crear cuenta
          </h2>

          <Input
            id="username"
            label="Usuario"
            autoComplete="username"
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <Input
            id="password_confirm"
            label="Confirmar contraseña"
            type="password"
            autoComplete="new-password"
            error={errors.password_confirm?.message}
            {...register('password_confirm')}
          />

          {isError && (
            <p className="text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-3 py-2">
              {getServerError(error)}
            </p>
          )}

          <Button type="submit" loading={isPending} className="w-full mt-1">
            Registrarse
          </Button>

          <p className="text-center text-xs text-text-secondary font-body">
            ¿Ya tienes cuenta?{' '}
            <Link
              to="/login"
              className="text-accent hover:text-accent-dim transition-colors duration-150"
            >
              Iniciar sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
