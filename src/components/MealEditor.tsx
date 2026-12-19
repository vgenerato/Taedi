import { Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { emptyMeal } from '../lib/rules.ts'
import type { Meal } from '../lib/types.ts'
import { Sheet } from './Sheet.tsx'

interface Props {
  open: boolean
  meal: Meal | null
  onClose: () => void
  onSave: (m: Meal) => void
  onDelete: (id: string) => void
  isNew: boolean
}

const NAMES = ['Café da Manhã', 'Colação', 'Almoço', 'Lanche', 'Jantar', 'Ceia']

function nowTime() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function newMealDraft(isExtra: boolean): Meal {
  return emptyMeal(isExtra ? 'Refeição Extra' : '', nowTime(), isExtra)
}

export function MealEditor({ open, meal, onClose, onSave, onDelete, isNew }: Props) {
  const [draft, setDraft] = useState<Meal | null>(meal)
  const [item, setItem] = useState('')

  useEffect(() => {
    setDraft(meal)
    setItem('')
  }, [meal])

  if (!draft) return <Sheet open={false} onClose={onClose} title="">{null}</Sheet>

  const extra = draft.isExtra
  const set = (patch: Partial<Meal>) => setDraft({ ...draft, ...patch })
  const addItem = () => {
    const v = item.trim()
    if (!v) return
    set({ items: [...draft.items, v] })
    setItem('')
  }
  const save = () => {
    const pendingItem = item.trim()
    const items = pendingItem ? [...draft.items, pendingItem] : draft.items
    onSave({ ...draft, items, name: draft.name.trim() || (extra ? 'Refeição Extra' : 'Refeição') })
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isNew ? (extra ? 'Registrar extra' : 'Nova refeição') : extra ? 'Editar extra' : 'Editar refeição'}
      accent={extra ? 'peach' : 'tamo'}
    >
      <div className="space-y-4">
        {!extra && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-forest-soft">Nome</span>
            <input
              value={draft.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder="Ex.: Almoço"
              className="w-full rounded-2xl border-2 border-line bg-cream px-4 py-3 font-semibold outline-none focus:border-tamo"
            />
            <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
              {NAMES.map((n) => (
                <button
                  key={n}
                  onClick={() => set({ name: n })}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                    draft.name === n ? 'bg-tamo text-white' : 'bg-tamo-soft text-tamo-dark'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>
        )}

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">Horário</span>
          <input
            type="time"
            value={draft.time}
            onChange={(e) => set({ time: e.target.value })}
            className="w-full rounded-2xl border-2 border-line bg-cream px-4 py-3 font-semibold outline-none focus:border-tamo"
          />
        </label>

        <div>
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">{extra ? 'O que foi?' : 'Itens consumidos'}</span>
          <ul className="mb-2 space-y-1.5">
            {draft.items.map((it, i) => (
              <li key={i} className="flex items-center gap-2 rounded-xl bg-cream py-2 pr-1 pl-3">
                <span className="flex-1 text-[15px]">{it}</span>
                <button
                  onClick={() => set({ items: draft.items.filter((_, k) => k !== i) })}
                  className="grid size-8 place-items-center rounded-full text-muted active:bg-white"
                  aria-label={`Remover ${it}`}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input
              value={item}
              onChange={(e) => setItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addItem())}
              placeholder={extra ? 'Ex.: 2 quadradinhos de chocolate' : 'Ex.: Frango grelhado'}
              className="min-w-0 flex-1 rounded-2xl border-2 border-line bg-cream px-4 py-3 outline-none focus:border-tamo"
            />
            <button
              onClick={addItem}
              className={`grid size-[52px] shrink-0 place-items-center rounded-2xl text-white active:scale-95 transition ${extra ? 'bg-peach' : 'bg-tamo'}`}
              aria-label="Adicionar item"
            >
              <Plus size={22} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-dashed border-line px-4 py-3 text-sm">
          <span className="font-semibold text-muted">Estimativa de calorias</span>
          <span className="rounded-full bg-boost-soft px-2.5 py-0.5 text-xs font-bold text-[#B8860B]">em breve</span>
        </div>

        {!extra && (
          <label className="flex items-center justify-between rounded-2xl bg-tamo-soft px-4 py-3">
            <span className="font-bold">Já comi essa refeição</span>
            <input
              type="checkbox"
              checked={draft.done}
              onChange={(e) => set({ done: e.target.checked, fedToPet: e.target.checked ? draft.fedToPet : false })}
              className="size-6 accent-[#2EC4B6]"
            />
          </label>
        )}

        <div className="flex gap-2 pt-1">
          {!isNew && (
            <button
              onClick={() => onDelete(draft.id)}
              className="grid size-[52px] shrink-0 place-items-center rounded-2xl bg-red-50 text-red-500 active:scale-95 transition"
              aria-label="Excluir"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button
            onClick={save}
            className={`flex-1 rounded-2xl py-3.5 text-lg font-extrabold text-white shadow-soft active:scale-[0.98] transition ${
              extra ? 'bg-peach' : 'bg-tamo'
            }`}
          >
            {isNew ? (extra ? 'Registrar' : 'Adicionar') : 'Salvar'}
          </button>
        </div>
      </div>
    </Sheet>
  )
}
