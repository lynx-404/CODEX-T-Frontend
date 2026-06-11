import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import client from '../api/client'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import TitanIcon from '../components/ui/TitanIcon'
import type { User } from '../types'

const schema = z.object({
  username: z.string().min(1, 'Campo requerido'),
  password: z.string().min(1, 'Campo requerido'),
})

type FormData = z.infer<typeof schema>

interface TokenResponse {
  access: string
  refresh: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const justRegistered = location.state?.registered === true

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const { mutate, isPending, isError } = useMutation({
    mutationFn: async (data: FormData) => {
      const { data: tokens } = await client.post<TokenResponse>('/auth/token/', data)
      const { data: user } = await client.get<User>('/auth/me/', {
        headers: { Authorization: `Bearer ${tokens.access}` },
      })
      return { tokens, user }
    },
    onSuccess: ({ tokens, user }) => {
      login(tokens.access, tokens.refresh, user)
      navigate('/titans', { replace: true })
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

      {/* Vignette radial */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 30%, rgba(0,0,0,0.65) 100%)',
        }}
      />

      <div className="w-full max-w-sm relative z-10">

        {/* Logo + icono */}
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
            Iniciar sesión
          </h2>

          <Input
            id="username"
            label="Usuario"
            autoComplete="username"
            error={errors.username?.message}
            {...register('username')}
          />

          <Input
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {justRegistered && (
            <p className="text-xs text-success font-body bg-success/10 border border-success/30 rounded px-3 py-2">
              Cuenta creada correctamente. Inicia sesión.
            </p>
          )}

          {isError && (
            <p className="text-xs text-danger font-body bg-danger/10 border border-danger/30 rounded px-3 py-2">
              Credenciales incorrectas. Intenta de nuevo.
            </p>
          )}

          <Button type="submit" loading={isPending} className="w-full mt-1">
            Acceder
          </Button>

          <p className="text-center text-xs text-text-secondary font-body">
            ¿No tienes cuenta?{' '}
            <Link
              to="/register"
              className="text-accent hover:text-accent-dim transition-colors duration-150"
            >
              Registrarse
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
