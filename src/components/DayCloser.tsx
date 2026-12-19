import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { act } from '../lib/actions.ts'
import { today, type ISODate } from '../lib/date.ts'
import { canUseBoost } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'
import type { DailyLog } from '../lib/types.ts'
import { BoostSheet } from './BoostSheet.tsx'
import { Burst } from './Burst.tsx'
import { toast } from './Toast.tsx'

export function DayCloser({ date, log }: { date: ISODate; log: DailyLog }) {
  const state = useAppState()
  const [boostOpen, setBoostOpen] = useState(false)
  const [burst, setBurst] = useState(0)
  const isToday = date === today()
  const future = date > today()
  const boostOk = canUseBoost(state, date).ok

  const yes = () => {
    act.setDiet(date, true)
    setBurst((b) => b + 1)
    toast(isToday ? '🎉 Dia cumprido! O Tamo está orgulhoso.' : 'Dia marcado como cumprido ✓')
  }
  const no = () => {
    if (boostOk) setBoostOpen(true)
    else act.setDiet(date, false)
  }

  let body
  if (future) {
    body = <p className="text-center text-sm font-semibold text-muted">Esse dia ainda não chegou 🌙</p>
  } else if (log.dietCompleted === true) {
    body = (
      <div className="flex items-center justify-between gap-3">
        <p className="font-extrabold text-tamo-dark">✅ Dieta cumprida!</p>
        <Undo onClick={() => act.reopenDay(date)} />
      </div>
    )
  } else if (log.boostUsed) {
    body = (
      <div className="flex items-center justify-between gap-3">
        <p className="font-extrabold text-[#B8860B]">⭐ Dia salvo com Boost</p>
        <Undo onClick={() => act.removeBoost(date)} label="Devolver boost" />
      </div>
    )
  } else if (log.dietCompleted === false) {
    body = (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-extrabold text-forest-soft">Dia não cumprido</p>
        <div className="flex gap-1.5">
          {boostOk && (
            <button onClick={() => setBoostOpen(true)} className="rounded-full bg-boost px-3 py-1.5 text-sm font-extrabold active:scale-95 transition">
              ⭐ Usar boost
            </button>
          )}
          <Undo onClick={() => act.reopenDay(date)} label="Reabrir" />
        </div>
      </div>
    )
  } else {
    body = (
      <>
        <p className="mb-3 text-center text-lg font-extrabold font-display">
          {isToday ? 'Dieta cumprida hoje?' : 'Dieta cumprida neste dia?'}
        </p>
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={yes}
            className="flex-[1.4] rounded-2xl bg-tamo py-3.5 text-lg font-extrabold text-white shadow-soft"
          >
            Sim, cumpri!
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }} onClick={no} className="flex-1 rounded-2xl bg-cream py-3.5 text-lg font-bold text-forest-soft ring-2 ring-line">
            Não
          </motion.button>
        </div>
      </>
    )
  }

  const tone =
    log.dietCompleted === true ? 'bg-tamo-soft ring-tamo/40' : log.boostUsed ? 'bg-boost-soft ring-boost' : 'bg-white ring-line'

  return (
    <section className={`relative rounded-[1.75rem] p-4 shadow-soft ring-2 transition-colors ${tone}`}>
      <AnimatePresence mode="wait">
        <motion.div key={`${log.dietCompleted}-${log.boostUsed}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
          {body}
        </motion.div>
      </AnimatePresence>
      {burst > 0 && <Burst key={burst} count={18} spread={140} />}
      <BoostSheet open={boostOpen} date={date} onClose={() => setBoostOpen(false)} fromNo={log.dietCompleted === null} />
    </section>
  )
}

function Undo({ onClick, label = 'Desfazer' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-sm font-bold text-forest-soft ring-1 ring-line active:scale-95 transition">
      <RotateCcw size={14} /> {label}
    </button>
  )
}
