/**
 * Mutações do estado. Cada operação é uma função pura (estado → estado),
 * testável sem navegador; `act` só as liga ao store.
 */
import type { ISODate } from './date.ts'
import { uid } from './id.ts'
import { canUseBoost, getLog } from './rules.ts'
import { blankState, seedState } from './seed.ts'
import { setState } from './store.ts'
import type { AppState, DailyLog, Meal, UserProfile } from './types.ts'

function withLog(state: AppState, date: ISODate, fn: (log: DailyLog) => DailyLog): AppState {
  return { ...state, dailyLogs: { ...state.dailyLogs, [date]: fn(getLog(state, date)) } }
}

function mapMeal(log: DailyLog, id: string, fn: (m: Meal) => Meal): DailyLog {
  return {
    ...log,
    meals: log.meals.map((m) => (m.id === id ? fn(m) : m)),
    extraMeals: log.extraMeals.map((m) => (m.id === id ? fn(m) : m)),
  }
}

export const ops = {
  upsertMeal(state: AppState, date: ISODate, meal: Meal): AppState {
    return withLog(state, date, (log) => {
      const key = meal.isExtra ? 'extraMeals' : 'meals'
      const list = log[key]
      const exists = list.some((m) => m.id === meal.id)
      return { ...log, [key]: exists ? list.map((m) => (m.id === meal.id ? meal : m)) : [...list, meal] }
    })
  },

  deleteMeal(state: AppState, date: ISODate, id: string): AppState {
    return withLog(state, date, (log) => ({
      ...log,
      meals: log.meals.filter((m) => m.id !== id),
      extraMeals: log.extraMeals.filter((m) => m.id !== id),
    }))
  },

  /** Desmarcar uma refeição tira a comidinha do chão (e do estômago) do Tamo. */
  toggleMealDone(state: AppState, date: ISODate, id: string): AppState {
    return withLog(state, date, (log) =>
      mapMeal(log, id, (m) => (m.isExtra ? m : { ...m, done: !m.done, fedToPet: m.done ? false : m.fedToPet })),
    )
  },

  feedMeal(state: AppState, date: ISODate, id: string): AppState {
    return withLog(state, date, (log) => mapMeal(log, id, (m) => ({ ...m, fedToPet: true })))
  },

  /** "Sim, cumpri" devolve um boost que tenha sido usado no dia. */
  setDiet(state: AppState, date: ISODate, completed: boolean): AppState {
    return withLog(state, date, (log) => ({
      ...log,
      dietCompleted: completed,
      boostUsed: completed ? false : log.boostUsed,
    }))
  },

  reopenDay(state: AppState, date: ISODate): AppState {
    return withLog(state, date, (log) => ({ ...log, dietCompleted: null, boostUsed: false }))
  },

  useBoost(state: AppState, date: ISODate, ref?: ISODate): AppState {
    if (!canUseBoost(state, date, ref).ok) return state
    return withLog(state, date, (log) => ({ ...log, dietCompleted: false, boostUsed: true }))
  },

  removeBoost(state: AppState, date: ISODate): AppState {
    return withLog(state, date, (log) => ({ ...log, boostUsed: false }))
  },

  updateProfile(state: AppState, patch: Partial<UserProfile>): AppState {
    return { ...state, userProfile: { ...state.userProfile, ...patch } }
  },

  /** Um peso por dia: registrar de novo na mesma data substitui. */
  addWeight(state: AppState, date: ISODate, weightKg: number): AppState {
    const rest = state.weightHistory.filter((w) => w.date !== date)
    return {
      ...state,
      weightHistory: [...rest, { id: uid('w'), date, weightKg }].sort((a, b) => a.date.localeCompare(b.date)),
    }
  },

  deleteWeight(state: AppState, id: string): AppState {
    return { ...state, weightHistory: state.weightHistory.filter((w) => w.id !== id) }
  },
}

type Ops = typeof ops
type Rest<F> = F extends (state: AppState, ...args: infer A) => AppState ? A : never

export const act = Object.fromEntries(
  Object.entries(ops).map(([name, fn]) => [
    name,
    (...args: unknown[]) => setState((s) => (fn as (s: AppState, ...a: unknown[]) => AppState)(s, ...args)),
  ]),
) as { [K in keyof Ops]: (...args: Rest<Ops[K]>) => void }

export function replaceAll(next: AppState): void {
  setState(() => next)
}

export function resetToSeed(): void {
  const s = seedState()
  s.userProfile.onboardingCompleted = true
  setState(() => s)
}

export function eraseAll(): void {
  const s = blankState()
  s.userProfile.onboardingCompleted = true
  setState(() => s)
}
