import { Plus, X } from 'lucide-react'
import type { WeaponMod } from '../../types'

export type ModFormItem = {
  name: string
  description: string
  slot: WeaponMod['slot']
}

const SLOTS: WeaponMod['slot'][] = ['optic', 'barrel', 'stock', 'underbarrel', 'tactical']

const SLOT_COLORS: Record<WeaponMod['slot'], string> = {
  optic:       'text-accent border-accent/30 bg-accent/10',
  barrel:      'text-text-secondary border-surface-2 bg-surface-2',
  stock:       'text-text-secondary border-surface-2 bg-surface-2',
  underbarrel: 'text-success border-success/30 bg-success/10',
  tactical:    'text-danger border-danger/30 bg-danger/10',
}

interface ModListEditorProps {
  value: ModFormItem[]
  onChange: (value: ModFormItem[]) => void
  error?: string
}

const EMPTY_MOD: ModFormItem = { name: '', description: '', slot: 'optic' }

export default function ModListEditor({ value, onChange, error }: ModListEditorProps) {
  function handleAdd() {
    onChange([...value, { ...EMPTY_MOD }])
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  function handleField<K extends keyof ModFormItem>(
    index: number,
    field: K,
    val: ModFormItem[K]
  ) {
    const next = [...value]
    next[index] = { ...next[index], [field]: val }
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-display font-semibold tracking-widest uppercase text-text-secondary">
          Mods
          {value.length > 0 && (
            <span className="ml-2 font-mono text-text-secondary/50 normal-case tracking-normal">
              ({value.length})
            </span>
          )}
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
          // NO MODS — press Add
        </p>
      )}

      <div className="flex flex-col gap-3">
        {value.map((mod, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 p-3 bg-surface-2 rounded-lg border border-surface-2"
          >
            {/* Fila superior: número + slot + nombre + X */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-text-secondary/50 w-5 text-right shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>

              <select
                value={mod.slot}
                onChange={(e) =>
                  handleField(index, 'slot', e.target.value as WeaponMod['slot'])
                }
                className={[
                  'rounded border px-2 py-1 text-xs font-mono uppercase tracking-wider',
                  'focus:outline-none transition-colors duration-150 cursor-pointer',
                  SLOT_COLORS[mod.slot],
                ].join(' ')}
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s} className="bg-surface text-text-primary normal-case">
                    {s}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={mod.name}
                onChange={(e) => handleField(index, 'name', e.target.value)}
                placeholder="Nombre del mod..."
                className="flex-1 rounded bg-surface border border-surface-2 px-3 py-1.5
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
                aria-label={`Eliminar mod ${index + 1}`}
              >
                <X size={13} strokeWidth={2.5} />
              </button>
            </div>

            {/* Descripción */}
            <textarea
              rows={2}
              value={mod.description}
              onChange={(e) => handleField(index, 'description', e.target.value)}
              placeholder="Descripción del mod..."
              className="w-full rounded bg-surface border border-surface-2 px-3 py-2
                         text-xs text-text-secondary font-body placeholder:text-text-secondary/40
                         resize-none focus:outline-none focus:border-accent transition-colors duration-150
                         ml-7"
            />
          </div>
        ))}
      </div>

      {error && (
        <p className="text-xs text-danger font-body">{error}</p>
      )}
    </div>
  )
}
