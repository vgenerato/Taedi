import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, monthKey, shiftMonth, today } from '../src/lib/date.ts'
import { ops } from '../src/lib/actions.ts'
import { blankState, seedState } from '../src/lib/seed.ts'
import { hydrate } from '../src/lib/storage.ts'
import {
  boostsLeft,
  canUseBoost,
  currentStreak,
  emptyMeal,
  getLog,
  pendingFood,
  tamoMood,
} from '../src/lib/rules.ts'
import type { AppState } from '../src/lib/types.ts'

const REF = '2026-12-19'

function keep(state: AppState, dates: string[]): AppState {
  return dates.reduce((s, d) => ops.setDiet(s, d, true), state)
}

test('sequência conta dias cumpridos e salvos por boost, terminando hoje', () => {
  let s = keep(blankState(), ['2026-12-15', '2026-12-16', '2026-12-18'])
  s = ops.useBoost(s, '2026-12-17', REF)
  assert.equal(currentStreak(s, REF), 4, 'hoje em aberto não quebra')
  s = ops.setDiet(s, REF, true)
  assert.equal(currentStreak(s, REF), 5)
})

test('um dia sem marcação quebra a sequência', () => {
  const s = keep(blankState(), ['2026-12-14', '2026-12-15', '2026-12-17', '2026-12-18'])
  assert.equal(currentStreak(s, REF), 2)
})

test('"não cumpri" sem boost quebra; com boost mantém', () => {
  let s = keep(blankState(), ['2026-12-17', '2026-12-18'])
  s = ops.setDiet(s, REF, false)
  assert.equal(currentStreak(s, REF), 2, 'hoje falhou, mas ainda vale a de ontem')
  assert.equal(currentStreak(s, addDays(REF, 1)), 0, 'amanhã a sequência já era')
  s = ops.useBoost(s, REF, REF)
  assert.equal(currentStreak(s, addDays(REF, 1)), 3)
})

test('5 boosts por mês, 1 por dia, e a cota volta no mês seguinte', () => {
  let s = blankState()
  for (let d = 1; d <= 5; d++) s = ops.useBoost(s, `2026-12-0${d}`, REF)
  assert.equal(boostsLeft(s, '2026-12'), 0)
  assert.equal(canUseBoost(s, '2026-12-06', REF).ok, false)
  const blocked = ops.useBoost(s, '2026-12-06', REF)
  assert.equal(blocked, s, 'sexto boost não muda nada')
  assert.equal(boostsLeft(s, shiftMonth('2026-12', 1)), 5)
  assert.equal(canUseBoost(s, '2026-12-01', REF).ok, false, 'dia já salvo')
})

test('boost não vale para dia cumprido nem para o futuro', () => {
  const s = ops.setDiet(blankState(), REF, true)
  assert.equal(canUseBoost(s, REF, REF).ok, false)
  assert.equal(canUseBoost(s, addDays(REF, 1), REF).ok, false)
})

test('marcar "cumpri" devolve o boost do dia', () => {
  let s = ops.useBoost(blankState(), REF, REF)
  assert.equal(boostsLeft(s, '2026-12'), 4)
  s = ops.setDiet(s, REF, true)
  assert.equal(boostsLeft(s, '2026-12'), 5)
  assert.equal(getLog(s, REF).boostUsed, false)
})

test('refeição registrada vira comidinha; alimentar e desmarcar tiram do chão', () => {
  let s = blankState()
  const lunch = getLog(s, REF).meals[1]
  assert.equal(pendingFood(getLog(s, REF)).length, 0)
  s = ops.toggleMealDone(s, REF, lunch.id)
  assert.deepEqual(pendingFood(getLog(s, REF)).map((m) => m.id), [lunch.id])
  s = ops.upsertMeal(s, REF, emptyMeal('Refeição Extra', '15:00', true))
  assert.equal(pendingFood(getLog(s, REF)).length, 2, 'extra nasce registrada')
  s = ops.feedMeal(s, REF, lunch.id)
  assert.equal(pendingFood(getLog(s, REF)).length, 1)
  s = ops.toggleMealDone(s, REF, lunch.id)
  assert.equal(getLog(s, REF).meals[1].fedToPet, false)
})

test('humor do Tamo segue a tabela do handover', () => {
  let s = blankState()
  assert.equal(tamoMood(s, '2026-12-10', 20), 'doente', 'dia sem registro')

  const log = getLog(s, REF)
  s = log.meals.slice(0, 2).reduce((acc, m) => ops.toggleMealDone(acc, REF, m.id), s)
  assert.equal(tamoMood(s, REF, 20), 'feliz', 'metade das refeições')

  s = ops.upsertMeal(s, REF, emptyMeal('Refeição Extra', '15:00', true))
  s = ops.upsertMeal(s, REF, emptyMeal('Refeição Extra', '21:00', true))
  assert.equal(tamoMood(s, REF, 20), 'gordinho', '2 extras no dia')

  s = ops.useBoost(s, REF, REF)
  assert.equal(tamoMood(s, REF, 20), 'boost', 'boost manda no humor')

  const sad = ops.setDiet(blankState(), REF, false)
  assert.equal(tamoMood(sad, REF, 20), 'doente')
})

test('seed abre com sequência de 7 dias, 2 boosts e comida pendente', () => {
  const t = today()
  const s = seedState(t)
  assert.equal(currentStreak(s, t), 7)
  assert.equal(boostsLeft(s, monthKey(t)) >= 3, true)
  assert.equal(pendingFood(getLog(s, t)).length, 2)
  assert.equal(s.weightHistory.at(-1)?.weightKg, 78.5)
})

test('importa o JSON de exemplo do handover, com boostUsageByMonth', () => {
  const s = hydrate({
    userProfile: { name: 'Ana', goal: 'Emagrecer 8kg', onboardingCompleted: false, createdAt: REF },
    settings: { monthlyBoostLimit: 5 },
    dailyLogs: {
      [REF]: {
        date: REF,
        dietCompleted: true,
        boostUsed: false,
        meals: [{ id: 'meal-1', name: 'Café', time: '08:30', items: ['Ovos'], isExtra: false, fedToPet: true }],
        extraMeals: [{ id: 'extra-1', name: 'Extra', time: '15:40', items: ['Chocolate'], fedToPet: false }],
      },
    },
    weightHistory: [{ id: 'w-1', date: '2026-11-25', weightKg: 82 }],
    boostUsageByMonth: { '2026-12': ['2026-12-12', '2026-12-14'] },
  })
  assert.equal(s.userProfile.name, 'Ana')
  assert.equal(s.dailyLogs[REF].meals[0].done, true)
  assert.equal(s.dailyLogs[REF].extraMeals[0].isExtra, true)
  assert.equal(boostsLeft(s, '2026-12'), 3)
  assert.equal(s.settings.mealTemplate.length, 4)
})
