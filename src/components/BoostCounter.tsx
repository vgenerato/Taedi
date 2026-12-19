import { monthKey, type ISODate } from '../lib/date.ts'
import { boostsLeft } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'

export function BoostCounter({ date }: { date: ISODate }) {
  const state = useAppState()
  const limit = state.settings.monthlyBoostLimit
  const left = boostsLeft(state, monthKey(date))
  return (
    <p className="text-center text-xs font-semibold text-muted">
      ⭐ {left}/{limit} boosts disponíveis neste mês · renovam todo dia 1º
    </p>
  )
}
