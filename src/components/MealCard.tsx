import { Check, Pencil, Sparkles } from 'lucide-react'
import type { Meal } from '../lib/types.ts'
import { foodIcon } from './FoodIcon.tsx'

interface Props {
  meal: Meal
  onToggle: () => void
  onEdit: () => void
  readOnly?: boolean
}

export function MealCard({ meal, onToggle, onEdit, readOnly }: Props) {
  const Icon = foodIcon(meal)
  return (
    <div
      className={`flex h-full flex-col rounded-[1.75rem] border-2 bg-white p-5 shadow-soft transition-colors ${
        meal.done ? 'border-tamo/50' : 'border-transparent'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${meal.done ? 'bg-tamo text-white' : 'bg-tamo-soft text-tamo-dark'}`}>
          <Icon size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-extrabold leading-tight">{meal.name}</h3>
          <p className="text-sm font-semibold text-muted">{meal.time}</p>
        </div>
        <button
          onClick={onToggle}
          disabled={readOnly}
          className={`grid size-11 shrink-0 place-items-center rounded-full border-2 transition active:scale-90 disabled:opacity-40 ${
            meal.done ? 'border-tamo bg-tamo text-white' : 'border-line text-line'
          }`}
          aria-label={meal.done ? `Desmarcar ${meal.name}` : `Marcar ${meal.name} como feita`}
          aria-pressed={meal.done}
        >
          <Check size={22} strokeWidth={3} />
        </button>
      </div>

      <ul className="no-scrollbar mt-4 flex-1 space-y-1.5 overflow-y-auto text-[15px]">
        {meal.items.length === 0 ? (
          <li className="text-muted italic">Nenhum item ainda — toque em editar.</li>
        ) : (
          meal.items.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-tamo" />
              <span>{item}</span>
            </li>
          ))
        )}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-muted">
          Estimativa: ~{meal.caloriesEstimate ?? '—'} kcal · em breve
        </span>
        {!readOnly && (
          <button onClick={onEdit} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold text-tamo-dark active:bg-tamo-soft">
            <Pencil size={14} /> Editar
          </button>
        )}
      </div>
      {meal.done && (
        <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-forest-soft">
          <Sparkles size={12} className="text-tamo" />
          {meal.fedToPet ? 'O Tamo já comeu essa!' : 'Esperando no chão do Tamo'}
        </p>
      )}
    </div>
  )
}

interface ExtraProps {
  extras: Meal[]
  onAdd: () => void
  onEdit: (m: Meal) => void
  readOnly?: boolean
}

export function ExtraCard({ extras, onAdd, onEdit, readOnly }: ExtraProps) {
  return (
    <div className="flex h-full flex-col rounded-[1.75rem] border-2 border-peach bg-gradient-to-b from-peach-soft to-white p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-peach text-2xl" aria-hidden="true">
          🍫
        </span>
        <div className="flex-1">
          <h3 className="text-lg font-extrabold leading-tight">Refeições Extras</h3>
          <p className="text-sm font-semibold text-[#C76A00]">
            {extras.length === 0 ? 'Nenhuma escapadinha' : `${extras.length} ${extras.length === 1 ? 'registrada' : 'registradas'}`}
          </p>
        </div>
      </div>
      <ul className="no-scrollbar mt-4 flex-1 space-y-2 overflow-y-auto">
        {extras.length === 0 && (
          <li className="text-[15px] text-muted">Chocolatinho, docinho, beliscada? Sem culpa: registre aqui e o Tamo te ajuda a voltar ao ritmo.</li>
        )}
        {extras.map((m) => (
          <li key={m.id}>
            <button
              onClick={() => !readOnly && onEdit(m)}
              className="w-full rounded-2xl bg-white/80 px-3 py-2 text-left ring-1 ring-peach/30 active:scale-[0.98] transition"
            >
              <span className="text-xs font-bold text-[#C76A00]">{m.time}</span>
              <span className="block text-[15px] leading-snug">{m.items.join(', ') || m.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {!readOnly && (
        <button onClick={onAdd} className="mt-3 rounded-2xl bg-peach py-3 font-extrabold text-white shadow-soft active:scale-[0.98] transition">
          + Registrar extra
        </button>
      )}
    </div>
  )
}
