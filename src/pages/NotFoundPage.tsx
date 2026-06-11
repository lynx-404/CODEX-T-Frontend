import { useNavigate } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-center gap-8 relative overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(rgba(245,166,35,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(245,166,35,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '44px 44px',
      }}
    >
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(10,11,14,0.85) 100%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-4">
        <span className="font-mono text-xs tracking-[0.4em] text-accent/60 uppercase">
          CODEX-T // SIGNAL LOST
        </span>

        <p className="font-display font-bold tracking-widest uppercase text-text-primary"
           style={{ fontSize: 'clamp(3rem, 12vw, 8rem)', lineHeight: 1 }}>
          404
        </p>

        <p className="font-display font-semibold text-xl tracking-[0.3em] uppercase text-text-secondary">
          UNIT NOT FOUND
        </p>

        <div className="w-24 h-px bg-accent/30" />

        <p className="font-mono text-xs text-text-secondary/50 tracking-widest">
          // LA UNIDAD SOLICITADA NO EXISTE EN LA BASE DE DATOS
        </p>

        <button
          onClick={() => navigate('/titans')}
          className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded
                     bg-accent/10 border border-accent/30 text-accent
                     font-display font-semibold text-sm tracking-widest uppercase
                     hover:bg-accent/20 hover:border-accent/60
                     transition-all duration-150"
        >
          <Home size={14} />
          Volver al inicio
        </button>
      </div>
    </div>
  )
}
