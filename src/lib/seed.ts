import { addDays, today, type ISODate } from './date.ts'
import { uid } from './id.ts'
import { DEFAULT_TEMPLATE } from './rules.ts'
import type { AppState, DailyLog, Meal } from './types.ts'

export function blankState(): AppState {
  return {
    version: 1,
    userProfile: { name: '', goal: '', onboardingCompleted: false, createdAt: today() },
    settings: { monthlyBoostLimit: 5, mealTemplate: DEFAULT_TEMPLATE.map((t) => ({ ...t })) },
    dailyLogs: {},
    weightHistory: [],
  }
}

const MENU: Record<string, string[][]> = {
  'Café da Manhã': [
    ['2 ovos mexidos', '1 fatia de pão integral', 'Café sem açúcar'],
    ['Iogurte natural', 'Granola sem açúcar', 'Morangos'],
    ['Tapioca com queijo branco', 'Café com leite desnatado'],
  ],
  Almoço: [
    ['Frango grelhado', 'Arroz integral', 'Brócolis e salada'],
    ['Peixe assado', 'Batata-doce', 'Salada verde'],
    ['Carne moída magra', 'Feijão', 'Abobrinha refogada'],
  ],
  Lanche: [['1 maçã', 'Castanhas'], ['Banana com aveia'], ['Iogurte grego']],
  Jantar: [
    ['Omelete de legumes', 'Salada'],
    ['Sopa de legumes com frango'],
    ['Salmão', 'Legumes no vapor'],
  ],
}

const EXTRAS = [
  ['2 quadradinhos de chocolate'],
  ['1 brigadeiro'],
  ['Pão de queijo'],
  ['Fatia de bolo de aniversário'],
]

function meal(name: string, time: string, items: string[], opts: Partial<Meal> = {}): Meal {
  return {
    id: uid(opts.isExtra ? 'extra' : 'meal'),
    name,
    time,
    items,
    caloriesEstimate: null,
    isExtra: false,
    done: true,
    fedToPet: true,
    ...opts,
  }
}

function day(date: ISODate, i: number, opts: { status: 'ok' | 'boost' | 'miss' | 'blank'; extras?: number }): DailyLog {
  const meals = DEFAULT_TEMPLATE.map((t, k) =>
    meal(t.name, t.time, MENU[t.name][(i + k) % 3], {
      done: opts.status === 'ok' || k < 2,
    }),
  )
  const extraMeals = Array.from({ length: opts.extras ?? 0 }, (_, k) =>
    meal('Refeição Extra', k ? '21:10' : '15:40', EXTRAS[(i + k) % EXTRAS.length], { isExtra: true }),
  )
  return {
    date,
    dietCompleted: opts.status === 'ok' ? true : opts.status === 'blank' ? null : false,
    boostUsed: opts.status === 'boost',
    meals,
    extraMeals,
  }
}

/**
 * Três semanas de histórico relativo a hoje, para o app abrir já com vida:
 * sequência de 7 dias, 2 boosts no mês, alguns extras, um dia esquecido e a
 * curva de peso descendo.
 */
export function seedState(ref: ISODate = today()): AppState {
  const s = blankState()
  s.userProfile = {
    name: 'Victor',
    goal: 'Emagrecer 8kg',
    onboardingCompleted: false,
    createdAt: addDays(ref, -24),
  }

  // índice = dias atrás. Ontem a ontem-6 formam a sequência atual de 7 dias.
  const plan: Array<{ status: 'ok' | 'boost' | 'miss' | 'blank'; extras?: number }> = [
    /* hoje fica separado */ { status: 'blank' },
    { status: 'ok' },
    { status: 'ok', extras: 1 },
    { status: 'boost' },
    { status: 'ok' },
    { status: 'boost', extras: 2 },
    { status: 'ok' },
    { status: 'ok' },
    { status: 'miss', extras: 1 },
    { status: 'ok' },
    { status: 'ok' },
    { status: 'blank' },
    { status: 'ok', extras: 1 },
    { status: 'ok' },
    { status: 'ok' },
    { status: 'miss' },
    { status: 'ok' },
    { status: 'ok' },
    { status: 'ok' },
  ]

  // Só 2 boosts no histórico: cabe na cota de qualquer mês, mesmo na virada.
  for (let back = plan.length - 1; back >= 1; back--) {
    if (plan[back].status === 'blank') continue
    const date = addDays(ref, -back)
    s.dailyLogs[date] = day(date, back, plan[back])
  }

  // Hoje: café registrado e já dado ao Tamo; almoço e um chocolatinho esperando no chão.
  const meals = DEFAULT_TEMPLATE.map((t) => meal(t.name, t.time, [], { done: false, fedToPet: false }))
  meals[0] = meal('Café da Manhã', '08:30', MENU['Café da Manhã'][0])
  meals[1] = meal('Almoço', '12:30', MENU['Almoço'][0], { fedToPet: false })
  s.dailyLogs[ref] = {
    date: ref,
    dietCompleted: null,
    boostUsed: false,
    meals,
    extraMeals: [meal('Refeição Extra', '15:40', EXTRAS[0], { isExtra: true, fedToPet: false })],
  }

  s.weightHistory = [
    { back: 24, kg: 82.0 },
    { back: 17, kg: 80.7 },
    { back: 10, kg: 79.6 },
    { back: 3, kg: 78.5 },
  ].map((w) => ({ id: uid('w'), date: addDays(ref, -w.back), weightKg: w.kg }))

  return s
}
