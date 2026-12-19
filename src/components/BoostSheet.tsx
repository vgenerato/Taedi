import { act } from '../lib/actions.ts'
import { monthKey, relativeDayLabel, type ISODate } from '../lib/date.ts'
import { boostsLeft, canUseBoost } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'
import { Sheet } from './Sheet.tsx'
import { Tamo } from './Tamo.tsx'
import { toast } from './Toast.tsx'

interface Props {
  open: boolean
  date: ISODate
  onClose: () => void
  /** Veio do "Não" do fechamento do dia: oferece registrar sem boost. */
  fromNo?: boolean
}

export function BoostSheet({ open, date, onClose, fromNo }: Props) {
  const state = useAppState()
  const left = boostsLeft(state, monthKey(date))
  const limit = state.settings.monthlyBoostLimit
  const check = canUseBoost(state, date)

  const use = () => {
    act.useBoost(date)
    toast('⭐ Boost usado — a sequência continua!')
    onClose()
  }
  const skip = () => {
    act.setDiet(date, false)
    toast('Tudo bem, amanhã é um novo dia 🌱')
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={fromNo ? 'Quer salvar a sequência?' : 'Usar Boost do Mês'} accent="boost">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <Tamo mood="boost" size={150} calm />
          <span className="absolute -top-1 -right-6 rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-sm font-extrabold shadow-soft">
            Aceito dessa vez!
          </span>
        </div>
        <p className="mt-2 text-[15px] text-forest-soft">
          Um boost protege <b className="text-forest">{relativeDayLabel(date).toLowerCase()}</b> e mantém sua sequência viva, mesmo sem cumprir a
          dieta. O Tamo fica contrariado, mas aceita.
        </p>
        <div className="mt-4 flex items-center gap-1.5" aria-label={`${left} de ${limit} boosts disponíveis`}>
          {Array.from({ length: limit }, (_, i) => (
            <span key={i} className={`text-2xl ${i < left ? '' : 'opacity-25 grayscale'}`}>
              ⭐
            </span>
          ))}
        </div>
        <p className="mt-1 text-sm font-bold text-[#B8860B]">
          {left}/{limit} disponíveis neste mês
        </p>

        <div className="mt-5 w-full space-y-2">
          {check.ok ? (
            <button onClick={use} className="w-full rounded-2xl bg-boost py-3.5 text-lg font-extrabold text-forest shadow-soft active:scale-[0.98] transition">
              ⭐ Usar 1 Boost
            </button>
          ) : (
            <p className="rounded-2xl bg-cream px-4 py-3 text-sm font-semibold text-forest-soft">{check.reason}</p>
          )}
          {fromNo && (
            <button onClick={skip} className="w-full rounded-2xl bg-cream py-3.5 font-bold text-forest-soft active:scale-[0.98] transition">
              Não, registrar sem boost
            </button>
          )}
        </div>
      </div>
    </Sheet>
  )
}
