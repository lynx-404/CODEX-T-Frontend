interface StatBarProps {
  label: string
  value: number
  max?: number
  className?: string
}

export default function StatBar({ label, value, max = 100, className = '' }: StatBarProps) {
  const pct = Math.min(100, Math.round((value / max) * 100))

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex justify-between items-baseline">
        <span className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
          {label}
        </span>
        <span className="text-sm font-mono text-accent tabular-nums">{value}</span>
      </div>
      <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
