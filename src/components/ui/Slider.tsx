import type { InputHTMLAttributes } from 'react'

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  error?: string
}

export default function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  error,
  id,
  ...props
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-baseline">
        <label
          htmlFor={id}
          className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary"
        >
          {label}
        </label>
        <span className="text-xl font-mono text-accent tabular-nums leading-none">
          {value}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer outline-none
          focus-visible:outline-none
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:size-[18px]
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-accent
          [&::-webkit-slider-thumb]:border-2
          [&::-webkit-slider-thumb]:border-background
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(245,166,35,0.45)]
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:duration-100
          [&::-webkit-slider-thumb:active]:scale-125
          [&::-moz-range-thumb]:size-[18px]
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-accent
          [&::-moz-range-thumb]:border-2
          [&::-moz-range-thumb]:border-background
          [&::-moz-range-thumb]:cursor-pointer
          [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(245,166,35,0.45)]"
        style={{
          background: `linear-gradient(to right, #f5a623 0%, #f5a623 ${pct}%, #1a1d24 ${pct}%, #1a1d24 100%)`,
        }}
        {...props}
      />

      {error && (
        <p className="text-xs text-danger font-body">{error}</p>
      )}
    </div>
  )
}
