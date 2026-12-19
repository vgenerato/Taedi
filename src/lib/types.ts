import type { ISODate } from './date.ts'

export interface Meal {
  id: string
  name: string
  /** "HH:MM" */
  time: string
  items: string[]
  /** Reservado para o cálculo automático de calorias (roadmap). */
  caloriesEstimate: number | null
  isExtra: boolean
  /**
   * Refeição registrada como feita. Refeições extras nascem registradas.
   * Só refeições registradas viram comidinha no chão do Tamo.
   */
  done: boolean
  fedToPet: boolean
}

export interface DailyLog {
  date: ISODate
  /** null = o dia ainda não foi fechado. */
  dietCompleted: boolean | null
  boostUsed: boolean
  meals: Meal[]
  extraMeals: Meal[]
}

export interface WeightEntry {
  id: string
  date: ISODate
  weightKg: number
}

export interface UserProfile {
  name: string
  goal: string
  onboardingCompleted: boolean
  createdAt: ISODate
}

export interface MealTemplate {
  name: string
  time: string
}

export interface Settings {
  monthlyBoostLimit: number
  /** Refeições com que cada dia novo começa. */
  mealTemplate: MealTemplate[]
}

export interface AppState {
  version: 1
  userProfile: UserProfile
  settings: Settings
  dailyLogs: Record<ISODate, DailyLog>
  weightHistory: WeightEntry[]
}

export type TamoMood = 'feliz' | 'gordinho' | 'doente' | 'boost'

export type DayMark = {
  completed: boolean
  boost: boolean
  extra: boolean
  /** Dia com algum registro, mesmo sem fechamento. */
  touched: boolean
}
