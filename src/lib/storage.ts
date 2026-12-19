/**
 * Camada de persistência. Hoje é localStorage (síncrono, sem flash na abertura);
 * trocar por IndexedDB ou nuvem é mudar só este arquivo.
 */
import { blankState, seedState } from './seed.ts'
import type { AppState, DailyLog, Meal, WeightEntry } from './types.ts'

const KEY = 'tamoleve.state.v1'

function str(v: unknown, fallback: string): string {
  return typeof v === 'string' ? v : fallback
}

function normalizeMeal(raw: unknown, isExtra: boolean, i: number): Meal | null {
  if (!raw || typeof raw !== 'object') return null
  const m = raw as Partial<Meal>
  return {
    id: str(m.id, `${isExtra ? 'extra' : 'meal'}-${i}-${Math.random().toString(36).slice(2, 8)}`),
    name: str(m.name, isExtra ? 'Refeição Extra' : 'Refeição'),
    time: str(m.time, '12:00'),
    items: Array.isArray(m.items) ? m.items.filter((x): x is string => typeof x === 'string') : [],
    caloriesEstimate: typeof m.caloriesEstimate === 'number' ? m.caloriesEstimate : null,
    isExtra,
    // Backups no formato do handover não trazem "done": refeição listada = refeição feita.
    done: isExtra ? true : typeof m.done === 'boolean' ? m.done : true,
    fedToPet: m.fedToPet === true,
  }
}

/**
 * Aceita estado parcial, versões antigas e o JSON de exemplo do handover
 * (com boostUsageByMonth) sem quebrar a tela.
 */
export function hydrate(raw: unknown): AppState {
  const base = blankState()
  if (!raw || typeof raw !== 'object') return base
  const s = raw as Record<string, unknown> & Partial<AppState>

  const logs: Record<string, DailyLog> = {}
  if (s.dailyLogs && typeof s.dailyLogs === 'object') {
    for (const [date, value] of Object.entries(s.dailyLogs)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !value || typeof value !== 'object') continue
      const l = value as Partial<DailyLog>
      logs[date] = {
        date,
        dietCompleted: typeof l.dietCompleted === 'boolean' ? l.dietCompleted : null,
        boostUsed: l.boostUsed === true,
        meals: (Array.isArray(l.meals) ? l.meals : [])
          .map((m, i) => normalizeMeal(m, false, i))
          .filter((m): m is Meal => m !== null),
        extraMeals: (Array.isArray(l.extraMeals) ? l.extraMeals : [])
          .map((m, i) => normalizeMeal(m, true, i))
          .filter((m): m is Meal => m !== null),
      }
    }
  }

  const byMonth = s.boostUsageByMonth
  if (byMonth && typeof byMonth === 'object') {
    for (const dates of Object.values(byMonth as Record<string, unknown>)) {
      if (!Array.isArray(dates)) continue
      for (const d of dates) {
        if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) continue
        logs[d] = logs[d] ?? { date: d, dietCompleted: null, boostUsed: false, meals: [], extraMeals: [] }
        if (logs[d].dietCompleted !== true) logs[d].boostUsed = true
      }
    }
  }

  const weights: WeightEntry[] = Array.isArray(s.weightHistory)
    ? s.weightHistory
        .filter((w): w is WeightEntry => !!w && typeof w.date === 'string' && typeof w.weightKg === 'number')
        .map((w, i) => ({ id: str(w.id, `w-${i}`), date: w.date, weightKg: w.weightKg }))
    : []

  const template = Array.isArray(s.settings?.mealTemplate)
    ? s.settings.mealTemplate.filter((t) => t && typeof t.name === 'string' && typeof t.time === 'string')
    : base.settings.mealTemplate

  return {
    version: 1,
    userProfile: { ...base.userProfile, ...(s.userProfile ?? {}) },
    settings: {
      monthlyBoostLimit:
        typeof s.settings?.monthlyBoostLimit === 'number' ? s.settings.monthlyBoostLimit : 5,
      mealTemplate: template.length ? template : base.settings.mealTemplate,
    },
    dailyLogs: logs,
    weightHistory: weights,
  }
}

/** Primeiro acesso abre com dados de exemplo, para o app já ter vida. */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedState()
    return hydrate(JSON.parse(raw))
  } catch {
    return seedState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* modo privado ou cota cheia: a sessão segue em memória */
  }
}

/** Pede ao navegador para não apagar os dados sob pressão de espaço. */
export function requestPersistence(): void {
  navigator.storage?.persist?.().catch(() => {})
}

export function exportJSON(state: AppState): string {
  return JSON.stringify({ app: 'TamoLeve', exportedAt: new Date().toISOString(), ...state }, null, 2)
}

export function parseImport(json: string): AppState {
  const parsed = JSON.parse(json)
  if (!parsed || typeof parsed !== 'object' || !('dailyLogs' in parsed || 'userProfile' in parsed)) {
    throw new Error('Esse arquivo não parece um backup do TamoLeve.')
  }
  const state = hydrate(parsed)
  state.userProfile.onboardingCompleted = true
  return state
}
