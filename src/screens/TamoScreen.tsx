import { AnimatePresence, animate, motion, useMotionValue, type PanInfo } from 'framer-motion'
import { Hand, Star } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BoostSheet } from '../components/BoostSheet.tsx'
import { Burst } from '../components/Burst.tsx'
import { foodIcon } from '../components/FoodIcon.tsx'
import { StreakBadge } from '../components/StreakBadge.tsx'
import { Tamo, type TamoReaction } from '../components/Tamo.tsx'
import { act } from '../lib/actions.ts'
import { monthKey, today } from '../lib/date.ts'
import { boostsLeft, currentStreak, getLog, moodLabel, pendingFood, registeredMeals, tamoMood } from '../lib/rules.ts'
import { useAppState } from '../lib/store.ts'
import type { Meal, TamoMood } from '../lib/types.ts'

/* Posições no chão (left %, bottom px), longe do corpo do Tamo e sem se encostarem. */
const SPOTS = [
  { left: 13, bottom: 34 },
  { left: 87, bottom: 34 },
  { left: 35, bottom: 4 },
  { left: 65, bottom: 4 },
  { left: 9, bottom: 108 },
  { left: 91, bottom: 108 },
  { left: 50, bottom: 0 },
]

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

function idleLine(mood: TamoMood, pending: number): string {
  if (mood === 'boost') return 'Hmpf. Aceito dessa vez! ⭐'
  if (mood === 'gordinho') return pending ? 'Ufa… mas ainda cabe mais um pouquinho 🍓' : 'Acho que exagerei um tiquinho… 🍓'
  if (mood === 'doente') return pending ? 'Tô fraquinho… me dá de comer?' : 'Tô meio fraquinho… registra umas refeições? 🥺'
  return pending ? 'Tô com fominha… arrasta pra mim! 😋' : 'Que dia gostoso! 🌿'
}

export function TamoScreen() {
  const state = useAppState()
  const date = today()
  const log = getLog(state, date)
  const mood = tamoMood(state, date)
  const food = pendingFood(log)
  const all = registeredMeals(log)
  const streak = currentStreak(state)
  const left = boostsLeft(state, monthKey(date))

  const tamoRef = useRef<HTMLDivElement>(null)
  const [reaction, setReaction] = useState<TamoReaction>('idle')
  const [speech, setSpeech] = useState<string | null>(null)
  const [burst, setBurst] = useState(0)
  const [hearts, setHearts] = useState(0)
  const [hover, setHover] = useState(false)
  const [look, setLook] = useState<{ x: number; y: number } | null>(null)
  const [boostOpen, setBoostOpen] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const react = (r: TamoReaction, line: string) => {
    setReaction(r)
    setSpeech(line)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setReaction('idle')
      setSpeech(null)
    }, 1800)
  }

  const isOverTamo = (point: { x: number; y: number }) => {
    const r = tamoRef.current?.getBoundingClientRect()
    if (!r) return false
    const x = point.x - window.scrollX
    const y = point.y - window.scrollY
    const pad = 24
    return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad
  }

  /* Vetor do Tamo até o dedo, normalizado: os olhos acompanham a comidinha. */
  const lookAt = (point: { x: number; y: number }) => {
    const r = tamoRef.current?.getBoundingClientRect()
    if (!r) return null
    const dx = point.x - window.scrollX - (r.left + r.width / 2)
    const dy = point.y - window.scrollY - (r.top + r.height * 0.45)
    return { x: Math.max(-1, Math.min(1, dx / 120)), y: Math.max(-1, Math.min(1, dy / 120)) }
  }

  const feed = (m: Meal) => {
    act.feedMeal(date, m.id)
    setBurst((b) => b + 1)
    setHover(false)
    setLook(null)
    react('eat', m.isExtra ? pick(['Docinho! Só um, hein? 🍫', 'Hmm… que pecado gostoso 🍫']) : pick(['Nham! Obrigado! 💚', 'Delícia! 😋', 'Nham nham nham!', 'Hmm, que gostoso!']))
    navigator.vibrate?.(30)
  }

  const pet = () => {
    setHearts((h) => h + 1)
    react('pet', pick(['Hihi, cócegas! 💚', 'Ronc ronc… 😌', 'Mais um pouquinho!', 'Você é o melhor! 🌿']))
  }

  const bubble = speech ?? idleLine(mood, food.length)
  const spots = useMemo(() => food.map((m, i) => ({ m, spot: SPOTS[i % SPOTS.length], lift: Math.floor(i / SPOTS.length) * 14 })), [food])

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-black tracking-tight">O Tamo</h1>
        <div className="flex items-center gap-1.5">
          <StreakBadge streak={streak} compact />
          <span className="rounded-full bg-tamo-soft px-2.5 py-1 text-xs font-extrabold text-tamo-dark">Humor: {moodLabel(state, date)}</span>
        </div>
      </header>

      <section className="relative h-[460px] overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#E9FBF8] via-[#F6FDF9] to-cream shadow-soft ring-1 ring-line">
        {/* cenário */}
        <div className="absolute top-6 left-6 size-14 rounded-full bg-boost/60 blur-[1px]" />
        <Cloud className="top-10 right-8" />
        <Cloud className="top-24 left-16 scale-75 opacity-70" />
        <div className="absolute inset-x-[-10%] bottom-[-60px] h-[170px] rounded-[50%] bg-gradient-to-b from-[#BDEBC8] to-[#A7E0B5]" />
        <Tuft className="bottom-20 left-6" />
        <Tuft className="bottom-16 right-10" />
        <Tuft className="bottom-6 left-1/2" />

        {/* balão de fala */}
        <AnimatePresence mode="wait">
          <motion.div
            key={bubble}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            className="absolute top-8 left-1/2 z-10 max-w-[78%] -translate-x-1/2 rounded-3xl bg-white px-4 py-2.5 text-center text-[15px] font-bold shadow-soft"
          >
            {bubble}
            <span className="absolute -bottom-2 left-1/2 size-4 -translate-x-1/2 rotate-45 bg-white" />
          </motion.div>
        </AnimatePresence>

        {/* o Tamo */}
        <div className="absolute inset-x-0 top-[92px] flex justify-center">
          <motion.div
            ref={tamoRef}
            className="relative"
            animate={{ scale: hover ? 1.08 : 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            onClick={pet}
          >
            <Tamo mood={mood} reaction={hover ? 'hungry' : reaction} pulse={burst + hearts} look={look} size={210} />
            {burst > 0 && <Burst key={`b${burst}`} count={16} spread={130} />}
            {hearts > 0 && <Hearts key={`h${hearts}`} />}
          </motion.div>
        </div>

        {/* comidinhas no chão */}
        <AnimatePresence>
          {spots.map(({ m, spot, lift }) => (
            <FoodItem
              key={m.id}
              meal={m}
              style={{ left: `${spot.left}%`, bottom: spot.bottom + lift + 12 }}
              onDrag={(p) => {
                setHover(isOverTamo(p))
                setLook(lookAt(p))
              }}
              onDrop={(p) => {
                if (isOverTamo(p)) {
                  feed(m)
                  return true
                }
                setHover(false)
                setLook(null)
                return false
              }}
            />
          ))}
        </AnimatePresence>

        {food.length === 0 && (
          <p className="absolute inset-x-0 bottom-4 text-center text-sm font-semibold text-forest-soft/80">
            {all.length === 0 ? 'Registre refeições no Diário e elas aparecem aqui 🍽️' : 'Tudo comidinho por hoje! 💚'}
          </p>
        )}
      </section>

      {food.length > 0 && (
        <p className="text-center text-sm font-semibold text-forest-soft">
          👆 Arraste {food.length === 1 ? 'a comidinha' : `as ${food.length} comidinhas`} até o Tamo
        </p>
      )}

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button
          onClick={() => setBoostOpen(true)}
          disabled={log.boostUsed || log.dietCompleted === true}
          className="flex items-center justify-center gap-2 rounded-2xl bg-boost px-4 py-3.5 font-extrabold text-forest shadow-soft active:scale-[0.98] transition disabled:bg-boost-soft disabled:text-forest-soft"
        >
          <Star size={18} className="fill-current" />
          {log.boostUsed ? 'Boost ativo hoje' : log.dietCompleted === true ? 'Dia cumprido — sem boost' : `Usar Boost do Mês (${left}/${state.settings.monthlyBoostLimit})`}
        </button>
        <motion.button
          whileTap={{ scale: 0.9, rotate: -8 }}
          onClick={pet}
          className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3.5 font-extrabold shadow-soft ring-1 ring-line"
        >
          Carinho <Hand size={18} className="text-tamo-dark" />
        </motion.button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Comidinhas" value={`${all.length - food.length}/${all.length}`} />
        <Stat label="Extras hoje" value={String(log.extraMeals.length)} tone={log.extraMeals.length >= 2 ? 'peach' : undefined} />
        <Stat label="Boosts" value={`${left}/${state.settings.monthlyBoostLimit}`} tone="boost" />
      </div>

      <BoostSheet open={boostOpen} date={date} onClose={() => setBoostOpen(false)} />
    </div>
  )
}

function FoodItem({
  meal,
  style,
  onDrag,
  onDrop,
}: {
  meal: Meal
  style: React.CSSProperties
  onDrag: (p: { x: number; y: number }) => void
  onDrop: (p: { x: number; y: number }) => boolean
}) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const Icon = foodIcon(meal)
  return (
    <motion.div
      className="absolute z-20 -translate-x-1/2 touch-none"
      style={{ ...style, x, y }}
      drag
      dragMomentum={false}
      whileDrag={{ scale: 1.18, zIndex: 30, rotate: -6 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
      onDrag={(_, info: PanInfo) => onDrag(info.point)}
      onDragEnd={(_, info: PanInfo) => {
        if (!onDrop(info.point)) {
          animate(x, 0, { type: 'spring', stiffness: 400, damping: 26 })
          animate(y, 0, { type: 'spring', stiffness: 400, damping: 26 })
        }
      }}
      role="button"
      aria-label={`${meal.name} — arraste até o Tamo`}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: Math.random() }}
        className="flex flex-col items-center"
      >
        <span
          className={`grid size-[58px] cursor-grab place-items-center rounded-full bg-white shadow-lift ring-4 active:cursor-grabbing ${
            meal.isExtra ? 'text-peach ring-peach/30' : 'text-tamo-dark ring-tamo/25'
          }`}
        >
          <Icon size={26} />
        </span>
        <span className="mt-1 max-w-[84px] truncate rounded-full bg-white/80 px-2 text-[10px] font-bold">{meal.isExtra ? 'Extra' : meal.name}</span>
      </motion.div>
    </motion.div>
  )
}

function Hearts() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="absolute text-2xl"
          style={{ left: `${25 + i * 12}%`, top: '30%' }}
          initial={{ y: 0, opacity: 0, scale: 0.4 }}
          animate={{ y: -90 - i * 8, opacity: [0, 1, 0], scale: 1, x: (i % 2 ? 1 : -1) * 12 }}
          transition={{ duration: 1.3, delay: i * 0.08 }}
        >
          💚
        </motion.span>
      ))}
    </div>
  )
}

function Cloud({ className }: { className: string }) {
  return (
    <motion.div
      className={`absolute h-7 w-20 rounded-full bg-white/90 ${className}`}
      animate={{ x: [0, 12, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
    >
      <span className="absolute -top-3 left-4 size-9 rounded-full bg-white/90" />
      <span className="absolute -top-1.5 left-10 size-7 rounded-full bg-white/90" />
    </motion.div>
  )
}

function Tuft({ className }: { className: string }) {
  return (
    <svg className={`absolute ${className}`} width="28" height="16" viewBox="0 0 28 16" aria-hidden="true">
      <path d="M2 16 Q6 4 9 16 Q13 0 17 16 Q21 5 26 16" fill="#8FD3A0" />
    </svg>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'peach' | 'boost' }) {
  const color = tone === 'peach' ? 'text-peach' : tone === 'boost' ? 'text-[#B8860B]' : 'text-tamo-dark'
  return (
    <div className="rounded-2xl bg-white py-2.5 shadow-soft">
      <p className={`font-display text-xl font-black ${color}`}>{value}</p>
      <p className="text-[11px] font-semibold text-muted">{label}</p>
    </div>
  )
}
