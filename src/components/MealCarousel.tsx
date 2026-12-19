import { motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, type ReactNode } from 'react'

interface Props {
  slides: { key: string; node: ReactNode; extra?: boolean }[]
  active: number
  onChange: (i: number) => void
}

/**
 * Carrossel 3D horizontal: o card em foco fica reto e grande, os vizinhos
 * giram em Y e encolhem. Arrasto horizontal troca de card; tocar num card
 * lateral traz ele para o centro.
 */
export function MealCarousel({ slides, active, onChange }: Props) {
  const panned = useRef(false)
  const go = (i: number) => onChange(Math.max(0, Math.min(slides.length - 1, i)))

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.15
    if (swipe < -50) go(active + 1)
    else if (swipe > 50) go(active - 1)
    window.setTimeout(() => (panned.current = false), 50)
  }

  return (
    <div>
      <motion.div
        className="relative h-[322px] select-none"
        style={{ perspective: 1100, touchAction: 'pan-y' }}
        onPanStart={() => (panned.current = true)}
        onPanEnd={onPanEnd}
        onClickCapture={(e) => {
          if (panned.current) {
            e.stopPropagation()
            e.preventDefault()
          }
        }}
      >
        {slides.map((s, i) => {
          const o = i - active
          const abs = Math.abs(o)
          return (
            <motion.div
              key={s.key}
              className="absolute top-2 left-1/2 h-[304px] w-[76%] max-w-[320px]"
              style={{ zIndex: 20 - abs, transformStyle: 'preserve-3d' }}
              initial={false}
              animate={{
                x: `${-50 + o * 72}%`,
                rotateY: o === 0 ? 0 : o < 0 ? 38 : -38,
                scale: 1 - Math.min(abs, 2) * 0.14,
                opacity: abs > 2 ? 0 : 1 - abs * 0.28,
                filter: o === 0 ? 'blur(0px)' : 'blur(0.5px)',
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              aria-hidden={o !== 0}
            >
              <div className={o === 0 ? 'h-full' : 'pointer-events-none h-full'}>{s.node}</div>
              {o !== 0 && abs <= 2 && (
                <button className="absolute inset-0 rounded-[1.75rem]" onClick={() => go(i)} aria-label="Ver este card" tabIndex={-1} />
              )}
            </motion.div>
          )
        })}
      </motion.div>

      <div className="mt-1 flex items-center justify-center gap-3">
        <button
          onClick={() => go(active - 1)}
          disabled={active === 0}
          className="grid size-8 place-items-center rounded-full text-forest-soft disabled:opacity-30 active:bg-tamo-soft"
          aria-label="Card anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.key}
              onClick={() => go(i)}
              className={`h-2 rounded-full transition-all ${
                i === active ? `w-6 ${s.extra ? 'bg-peach' : 'bg-tamo'}` : `w-2 ${s.extra ? 'bg-peach/40' : 'bg-line'}`
              }`}
              aria-label={`Ir para o card ${i + 1}`}
            />
          ))}
        </div>
        <button
          onClick={() => go(active + 1)}
          disabled={active === slides.length - 1}
          className="grid size-8 place-items-center rounded-full text-forest-soft disabled:opacity-30 active:bg-tamo-soft"
          aria-label="Próximo card"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
