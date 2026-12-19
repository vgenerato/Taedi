import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { fromISODate, monthDays, monthKey, monthLabel, shiftMonth, today, type ISODate } from '../lib/date.ts'
import { dayMark, monthSummary } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'

const HEAD = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

export function Calendar({ onPick }: { onPick?: (d: ISODate) => void }) {
  const state = useAppState()
  const [month, setMonth] = useState(monthKey(today()))
  const days = monthDays(month)
  const lead = fromISODate(days[0]).getDay()
  const t = today()
  const sum = monthSummary(state, month)
  const limit = state.settings.monthlyBoostLimit

  return (
    <section className="rounded-[1.75rem] bg-white p-4 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => setMonth(shiftMonth(month, -1))} className="grid size-9 place-items-center rounded-full active:bg-tamo-soft" aria-label="Mês anterior">
          <ChevronLeft size={18} />
        </button>
        <h3 className="text-lg font-extrabold">{monthLabel(month)}</h3>
        <button
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= monthKey(t)}
          className="grid size-9 place-items-center rounded-full active:bg-tamo-soft disabled:opacity-25"
          aria-label="Próximo mês"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-1.5 text-center">
        {HEAD.map((h, i) => (
          <span key={i} className="pb-1 text-[11px] font-extrabold text-muted">
            {h}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`l${i}`} />
        ))}
        {days.map((d) => {
          const mark = dayMark(state.dailyLogs[d])
          const future = d > t
          const isToday = d === t
          const n = Number(d.slice(8))
          let circle = 'border-2 border-[#D5D9D6] text-muted'
          if (mark.completed) circle = 'bg-tamo text-white border-2 border-tamo'
          else if (mark.boost) circle = 'bg-boost-soft text-forest border-2 border-boost'
          if (future) circle = 'border-2 border-dashed border-line text-line'
          return (
            <button
              key={d}
              disabled={future}
              onClick={() => onPick?.(d)}
              className="relative mx-auto grid size-10 place-items-center"
              aria-label={`${n}: ${mark.completed ? 'dieta cumprida' : mark.boost ? 'salvo com boost' : 'não cumprido'}${mark.extra ? ', com extra' : ''}`}
            >
              <span className={`grid size-9 place-items-center rounded-full text-sm font-extrabold ${circle} ${isToday ? 'ring-2 ring-forest ring-offset-2' : ''}`}>
                {n}
              </span>
              {mark.boost && (
                <span className="absolute -top-0.5 -right-0.5 text-[13px] leading-none drop-shadow-sm" aria-hidden="true">
                  ⭐
                </span>
              )}
              {mark.extra && <span className="absolute -bottom-0.5 left-1/2 size-2 -translate-x-1/2 rounded-full bg-peach ring-2 ring-white" />}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] font-semibold text-forest-soft">
        <Legend dot="bg-tamo" label="Cumprida" />
        <Legend dot="border-2 border-[#D5D9D6]" label="Não preenchido" />
        <Legend dot="bg-peach size-2!" label="Extra" />
        <span className="flex items-center gap-1">⭐ Boost</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl bg-cream px-3 py-2.5 text-sm">
        <span className="whitespace-nowrap font-semibold text-forest-soft">
          {sum.completed} {sum.completed === 1 ? 'dia cumprido' : 'dias cumpridos'}
        </span>
        <span className="whitespace-nowrap font-extrabold text-[#B8860B]">
          Boosts usados este mês: {sum.boosts} / {limit}
        </span>
      </div>
    </section>
  )
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`inline-block size-3 rounded-full ${dot}`} /> {label}
    </span>
  )
}
