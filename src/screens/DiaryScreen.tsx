import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BoostCounter } from '../components/BoostCounter.tsx'
import { DayCloser } from '../components/DayCloser.tsx'
import { MealCarousel } from '../components/MealCarousel.tsx'
import { ExtraCard, MealCard } from '../components/MealCard.tsx'
import { MealEditor, newMealDraft } from '../components/MealEditor.tsx'
import { StreakBadge } from '../components/StreakBadge.tsx'
import { TamoFace } from '../components/TamoFace.tsx'
import { toast } from '../components/Toast.tsx'
import { act } from '../lib/actions.ts'
import { addDays, fromISODate, minutesNow, timeToMinutes, today, type ISODate } from '../lib/date.ts'
import { currentStreak, getLog, sortByTime } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'
import type { Meal } from '../lib/types.ts'

const MONTH_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function dateChip(d: ISODate): string {
  const dt = fromISODate(d)
  const tail = `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`
  if (d === today()) return `Hoje, ${tail}`
  if (d === addDays(today(), -1)) return `Ontem, ${tail}`
  return `${WEEKDAY_SHORT[dt.getDay()]}, ${tail}`
}

/** Card que abre em foco: a próxima refeição ainda não feita, pelo horário. */
function initialSlide(meals: Meal[], date: ISODate): number {
  if (date !== today()) return 0
  const now = minutesNow()
  const pending = meals.findIndex((m) => !m.done)
  if (pending === -1) return meals.length // tudo feito: mostra os extras
  const upcoming = meals.findIndex((m) => !m.done && timeToMinutes(m.time) >= now - 90)
  return upcoming === -1 ? pending : upcoming
}

export function DiaryScreen({ date, setDate }: { date: ISODate; setDate: (d: ISODate) => void }) {
  const state = useAppState()
  const log = getLog(state, date)
  const meals = useMemo(() => sortByTime(log.meals), [log.meals])
  const streak = currentStreak(state)
  const [active, setActive] = useState(() => initialSlide(meals, date))
  const [editing, setEditing] = useState<{ meal: Meal; isNew: boolean } | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const changeDate = (d: ISODate) => {
    setDate(d)
    setActive(initialSlide(sortByTime(getLog(state, d).meals), d))
  }
  const openEditor = (meal: Meal, isNew: boolean) => {
    setEditing({ meal, isNew })
    setSheetOpen(true)
  }

  const save = (m: Meal) => {
    act.upsertMeal(date, m)
    setSheetOpen(false)
    if (m.isExtra) {
      if (editing?.isNew) toast('🍫 Extra registrado — o Tamo já viu!')
      setActive(meals.length)
    } else {
      const next = sortByTime(editing?.isNew ? [...log.meals, m] : log.meals.map((x) => (x.id === m.id ? m : x)))
      setActive(next.findIndex((x) => x.id === m.id))
      if (m.done && !editing?.meal.done) toast('Refeição registrada! Tem comidinha para o Tamo 🍽️')
    }
  }
  const remove = (id: string) => {
    act.deleteMeal(date, id)
    setSheetOpen(false)
    setActive((a) => Math.max(0, Math.min(a, meals.length - 1)))
  }
  const toggle = (m: Meal) => {
    act.toggleMealDone(date, m.id)
    if (!m.done) toast(`${m.name} registrado! Corre dar pro Tamo 🍽️`)
  }

  const slides = [
    ...meals.map((m) => ({
      key: m.id,
      node: <MealCard meal={m} onToggle={() => toggle(m)} onEdit={() => openEditor(m, false)} />,
    })),
    {
      key: 'extras',
      extra: true,
      node: (
        <ExtraCard
          extras={sortByTime(log.extraMeals)}
          onAdd={() => openEditor(newMealDraft(true), true)}
          onEdit={(m) => openEditor(m, false)}
        />
      ),
    },
  ]

  const doneCount = meals.filter((m) => m.done).length

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TamoFace size={36} />
          <h1 className="text-2xl font-black tracking-tight">
            Tamo<span className="text-tamo">Leve</span>
          </h1>
        </div>
        <StreakBadge streak={streak} />
      </header>

      <div className="flex items-center justify-between rounded-full bg-white p-1 shadow-soft">
        <button onClick={() => changeDate(addDays(date, -1))} className="grid size-10 place-items-center rounded-full active:bg-tamo-soft" aria-label="Dia anterior">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => changeDate(today())} className="font-display text-base font-extrabold" title="Voltar para hoje">
          {dateChip(date)}
        </button>
        <button
          onClick={() => changeDate(addDays(date, 1))}
          disabled={date >= today()}
          className="grid size-10 place-items-center rounded-full active:bg-tamo-soft disabled:opacity-25"
          aria-label="Próximo dia"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <DayCloser date={date} log={log} />

      <section>
        <div className="mb-1 flex items-baseline justify-between px-1">
          <h2 className="text-lg font-extrabold">Refeições</h2>
          <span className="text-sm font-semibold text-muted">
            {doneCount}/{meals.length} registradas
          </span>
        </div>
        <div className="-mx-4 overflow-hidden px-4">
          <MealCarousel slides={slides} active={Math.min(active, slides.length - 1)} onChange={setActive} />
        </div>
      </section>

      <button
        onClick={() => openEditor(newMealDraft(false), true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-tamo/60 bg-white/60 py-3.5 font-extrabold text-tamo-dark active:scale-[0.98] transition"
      >
        <Plus size={20} /> Adicionar Refeição
      </button>

      <BoostCounter date={date} />

      <MealEditor
        open={sheetOpen}
        meal={editing?.meal ?? null}
        isNew={editing?.isNew ?? false}
        onClose={() => setSheetOpen(false)}
        onSave={save}
        onDelete={remove}
      />
    </div>
  )
}
