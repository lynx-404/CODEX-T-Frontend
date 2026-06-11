import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export default function Input({ label, error, id, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={[
          'w-full rounded bg-surface border px-3 py-2 text-sm text-text-primary',
          'placeholder:text-text-secondary transition-colors duration-150',
          'focus:outline-none focus:border-accent',
          error ? 'border-danger' : 'border-surface-2',
          className,
        ].join(' ')}
        {...props}
      />
      {error && (
        <p className="text-xs text-danger font-body">{error}</p>
      )}
    </div>
  )
}
