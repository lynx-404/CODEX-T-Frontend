interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'size-4 border-2',
  md: 'size-7 border-2',
  lg: 'size-12 border-[3px]',
}

export default function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={[
        'block rounded-full border-accent border-t-transparent animate-spin',
        sizeClasses[size],
        className,
      ].join(' ')}
    />
  )
}
