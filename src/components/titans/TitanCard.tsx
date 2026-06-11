import { Link } from 'react-router-dom'
import type { Titan, Faction } from '../../types'
import Badge from '../ui/Badge'
import StatBar from '../ui/StatBar'

function FactionBadge({ faction }: { faction: Faction | null }) {
  if (!faction) return null
  const isIMC = faction.name.toLowerCase().includes('imc')
  return (
    <Badge variant={isIMC ? 'accent' : 'success'}>
      {faction.name}
    </Badge>
  )
}

interface TitanCardProps {
  titan: Titan
}

export default function TitanCard({ titan }: TitanCardProps) {
  const durability = titan.durability ?? 0
  const mobility = titan.mobility ?? 0
  const damage = titan.damage ?? 0
  
  const getRoleDisplay = (role: string) => {
    const roles: Record<string, string> = {
      'assault': 'Assault',
      'arc': 'Arc',
      'ogre': 'Ogre',
      'stryder': 'Stryder'
    }
    return roles[role] || role
  }

  return (
    <Link
      to={`/titans/${titan.slug}`}
      className="group relative flex flex-col bg-surface border border-surface-2 rounded-lg
                 overflow-hidden h-[360px] transition-all duration-200
                 hover:border-accent hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(245,166,35,0.12)]"
    >
      <div className="relative shrink-0" style={{ height: '60%' }}>
        {titan.image_url ? (
          <img
            src={titan.image_url}
            alt={titan.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-surface-2 flex items-center justify-center">
            <span className="font-display font-bold text-8xl text-surface/50 tracking-widest select-none">
              {titan.name.charAt(0)}
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3 z-10">
          <FactionBadge faction={titan.faction} />
        </div>

        {!titan.is_published && (
          <div className="absolute top-3 left-3 z-10">
            <Badge variant="neutral">Draft</Badge>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-surface via-surface/75 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 px-4 pb-4 z-10">
          <h2
            className="font-display font-bold text-2xl tracking-wide text-text-primary leading-tight
                       group-hover:text-accent transition-colors duration-200"
          >
            {titan.name}
          </h2>
          <p className="text-text-secondary text-[11px] font-mono tracking-[0.15em] uppercase mt-0.5">
            {getRoleDisplay(titan.role)}
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-3 flex flex-col justify-center gap-2.5 border-t border-surface-2 bg-surface">
        <StatBar label="Durability" value={durability} max={100} />
        <StatBar label="Mobility"   value={mobility} max={100} />
        <StatBar label="Damage"     value={damage} max={100} />
      </div>
    </Link>
  )
}

export function TitanCardSkeleton() {
  return (
    <div className="flex flex-col bg-surface border border-surface-2 rounded-lg overflow-hidden h-[360px] animate-pulse">
      <div className="shrink-0 bg-surface-2" style={{ height: '60%' }} />
      <div className="flex-1 px-4 py-3 flex flex-col justify-center gap-3 border-t border-surface-2">
        {[72, 55, 88].map((w) => (
          <div key={w} className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <div className="h-2.5 bg-surface-2 rounded w-16" />
              <div className="h-2.5 bg-surface-2 rounded w-8" />
            </div>
            <div className="h-1.5 bg-surface-2 rounded-full">
              <div
                className="h-full bg-surface rounded-full"
                style={{ width: `${w}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}