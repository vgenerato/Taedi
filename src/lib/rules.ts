/**
 * Regras puras do TamoLeve. Nada aqui guarda contador: sequência, boosts do mês
 * e humor do Tamo são sempre recalculados a partir dos registros diários.
 */
import { addDays, monthDays, monthKey, today, type ISODate } from './date.ts'
import { uid } from './id.ts'
import type { AppState, DailyLog, DayMark, Meal, TamoMood } from './types.ts'

export const DEFAULT_TEMPLATE = [
  { name: 'Café da Manhã', time: '08:00' },
  { name: 'Almoço', time: '12:30' },
  { name: 'Lanche', time: '16:00' },
  { name: 'Jantar', time: '19:30' },
]

export function emptyMeal(name: string, time: string, isExtra = false): Meal {
  return {
    id: uid(isExtra ? 'extra' : 'meal'),
    name,
    time,
    items: [],
    caloriesEstimate: null,
    isExtra,
    done: isExtra,
    fedToPet: false,
  }
}

/**
 * Dia novo, montado a partir do modelo de refeições. Não é gravado até alguém
 * mexer nele, então os ids precisam ser estáveis entre leituras.
 */
export function freshLog(state: AppState, date: ISODate): DailyLog {
  return {
    date,
    dietCompleted: null,
    boostUsed: false,
    meals: state.settings.mealTemplate.map((t, i) => ({ ...emptyMeal(t.name, t.time), id: `meal-${date}-${i}` })),
    extraMeals: [],
  }
}

export function getLog(state: AppState, date: ISODate): DailyLog {
  return state.dailyLogs[date] ?? freshLog(state, date)
}

export function sortByTime(meals: Meal[]): Meal[] {
  return [...meals].sort((a, b) => a.time.localeCompare(b.time))
}

/** Dia que conta para a sequência: dieta cumprida ou salvo por um boost. */
export function isDayKept(log: DailyLog | undefined): boolean {
  return !!log && (log.dietCompleted === true || log.boostUsed)
}

/**
 * Dias consecutivos mantidos, terminando hoje. Se hoje ainda não foi mantido,
 * a contagem parte de ontem: o dia em aberto não quebra a sequência.
 */
export function currentStreak(state: AppState, ref: ISODate = today()): number {
  let day = isDayKept(state.dailyLogs[ref]) ? ref : addDays(ref, -1)
  let count = 0
  while (isDayKept(state.dailyLogs[day])) {
    count++
    day = addDays(day, -1)
  }
  return count
}

export function boostsUsedInMonth(state: AppState, month: string): ISODate[] {
  return Object.values(state.dailyLogs)
    .filter((l) => l.boostUsed && monthKey(l.date) === month)
    .map((l) => l.date)
    .sort()
}

export function boostsLeft(state: AppState, month: string): number {
  return Math.max(0, state.settings.monthlyBoostLimit - boostsUsedInMonth(state, month).length)
}

export type BoostCheck = { ok: true } | { ok: false; reason: string }

export function canUseBoost(state: AppState, date: ISODate, ref: ISODate = today()): BoostCheck {
  const log = state.dailyLogs[date]
  if (date > ref) return { ok: false, reason: 'Boost só vale para hoje ou dias que já passaram.' }
  if (log?.boostUsed) return { ok: false, reason: 'Este dia já foi salvo com um boost.' }
  if (log?.dietCompleted === true) return { ok: false, reason: 'Dieta cumprida — não precisa de boost!' }
  if (boostsLeft(state, monthKey(date)) <= 0)
    return { ok: false, reason: 'Os 5 boosts deste mês já foram usados.' }
  return { ok: true }
}

export function registeredMeals(log: DailyLog): Meal[] {
  return [...log.meals.filter((m) => m.done), ...log.extraMeals]
}

/** Comidinhas que estão no chão esperando o Tamo. */
export function pendingFood(log: DailyLog): Meal[] {
  return sortByTime(registeredMeals(log).filter((m) => !m.fedToPet))
}

export function fillRatio(log: DailyLog): number {
  if (log.meals.length === 0) return 0
  return log.meals.filter((m) => m.done).length / log.meals.length
}

/**
 * Humor do Tamo para um dia:
 * 1. boost usado → contrariado, mas aceita;
 * 2. 2+ extras no dia, ou 4+ nos últimos 3 dias → gordinho;
 * 3. dia fechado como "não cumpri" → doente;
 * 4. dieta cumprida ou metade das refeições registradas → feliz;
 * 5. ainda cedo e ontem foi um bom dia → feliz;
 * 6. o resto (poucas marcações, dias sem registro) → doente.
 */
export function tamoMood(state: AppState, date: ISODate, hour = new Date().getHours()): TamoMood {
  const log = getLog(state, date)
  if (log.boostUsed) return 'boost'

  const recentExtras = [0, 1, 2].reduce(
    (sum, back) => sum + (state.dailyLogs[addDays(date, -back)]?.extraMeals.length ?? 0),
    0,
  )
  if (log.extraMeals.length >= 2 || recentExtras >= 4) return 'gordinho'
  if (log.dietCompleted === false) return 'doente'
  if (log.dietCompleted === true || fillRatio(log) >= 0.5) return 'feliz'

  const isToday = date === today()
  const yesterdayKept = isDayKept(state.dailyLogs[addDays(date, -1)])
  if (isToday && yesterdayKept && (hour < 12 || fillRatio(log) > 0)) return 'feliz'
  return 'doente'
}

export function moodLabel(state: AppState, date: ISODate): string {
  const mood = tamoMood(state, date)
  const log = getLog(state, date)
  switch (mood) {
    case 'boost':
      return 'Contrariado 😤'
    case 'gordinho':
      return 'Empanturrado 🍫'
    case 'doente':
      return log.dietCompleted === false ? 'Tristinho 🤒' : 'Com saudade 🥺'
    case 'feliz':
      return log.dietCompleted === true && pendingFood(log).length === 0 ? 'Muito Feliz! ✨' : 'Feliz 🌿'
  }
}

export function dayMark(log: DailyLog | undefined): DayMark {
  return {
    completed: log?.dietCompleted === true,
    boost: !!log?.boostUsed,
    extra: (log?.extraMeals.length ?? 0) > 0,
    touched: !!log && (log.dietCompleted !== null || registeredMeals(log).length > 0),
  }
}

export function monthSummary(state: AppState, month: string) {
  const days = monthDays(month)
  const logs = days.map((d) => state.dailyLogs[d])
  return {
    completed: logs.filter((l) => l?.dietCompleted === true).length,
    boosts: boostsUsedInMonth(state, month).length,
    extras: logs.reduce((s, l) => s + (l?.extraMeals.length ?? 0), 0),
  }
}

export function latestWeight(state: AppState) {
  const sorted = [...state.weightHistory].sort((a, b) => a.date.localeCompare(b.date))
  return { latest: sorted.at(-1), first: sorted[0], sorted }
}
