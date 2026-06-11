import { Plus, X } from 'lucide-react'

interface AbilityListEditorProps {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
}

export default function AbilityListEditor({ value, onChange, error }: AbilityListEditorProps) {
  function handleChange(index: number, text: string) {
    const next = [...value]
    next[index] = text
    onChange(next)
  }

  function handleAdd() {
    onChange([...value, ''])
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
          Abilities
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono
                     tracking-wider uppercase bg-surface-2 text-text-secondary border border-surface-2
                     hover:border-accent hover:text-accent transition-colors duration-150"
        >
          <Plus size={11} strokeWidth={2.5} />
          Add
        </button>
      </div>

      {value.length === 0 && (
        <p className="text-xs font-mono text-text-secondary/50 text-center py-4 border border-dashed border-surface-2 rounded-lg">
          // NO ABILITIES — press Add
        </p>
      )}

      <div className="flex flex-col gap-2">
        {value.map((ability, index) => (
          <div key={index} className="flex items-center gap-2 group">
            <span className="text-[10px] font-mono text-text-secondary/50 w-5 text-right shrink-0">
              {String(index + 1).padStart(2, '0')}
            </span>
            <input
              type="text"
              value={ability}
              onChange={(e) => handleChange(index, e.target.value)}
              placeholder={`Ability ${index + 1}...`}
              className="flex-1 rounded bg-surface-2 border border-surface-2 px-3 py-2
                         text-sm text-text-primary font-body placeholder:text-text-secondary/40
                         focus:outline-none focus:border-accent transition-colors duration-150"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="shrink-0 size-7 rounded flex items-center justify-center
                         text-text-secondary/40 hover:text-danger hover:bg-danger/10
                         border border-transparent hover:border-danger/30
                         transition-all duration-150"
              aria-label={`Eliminar ability ${index + 1}`}
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-xs text-danger font-body">{error}</p>
      )}
    </div>
  )
}
