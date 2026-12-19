import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Tamo } from './Tamo.tsx'
import type { TamoMood } from '../lib/types.ts'

const STEPS: { title: string; text: string; mood: TamoMood; art?: string }[] = [
  {
    title: 'Bem-vindo ao TamoLeve!',
    text: 'Este é o Tamo. Ele vai te acompanhar na dieta — e o humor dele depende de como você cuida de vocês dois. 🌿',
    mood: 'feliz',
  },
  {
    title: 'Registre suas refeições',
    text: 'No Diário, deslize o carrossel e marque cada refeição. O último card, laranjinha, é das Refeições Extras: chocolatinho, docinho… sem culpa, só registre.',
    mood: 'gordinho',
    art: '🍳 🥗 🍎 🍫',
  },
  {
    title: 'Alimente o Tamo',
    text: 'Cada refeição registrada vira uma comidinha no chão da tela do Tamo. Arraste até ele e veja a festa!',
    mood: 'feliz',
    art: '👆 🍽️ ➜ 💚',
  },
  {
    title: 'Sequência e Boosts',
    text: 'Feche o dia respondendo "Dieta cumprida?". Dias cumpridos mantêm a sequência 🔥. Escorregou? Você tem 5 boosts ⭐ por mês para salvar a sequência — o Tamo aceita, mas fica contrariado.',
    mood: 'boost',
  },
]

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const step = STEPS[i]
  const last = i === STEPS.length - 1

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-forest/40 backdrop-blur-sm sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial"
    >
      <motion.div
        className="relative w-full max-w-md rounded-t-[2.25rem] bg-cream px-6 pt-5 pb-safe shadow-lift sm:rounded-[2.25rem] sm:pb-6"
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        <div className="flex justify-end">
          {!last && (
            <button onClick={onDone} className="rounded-full px-3 py-1.5 text-sm font-bold text-muted active:bg-white">
              Pular
            </button>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.22 }}
            className="flex min-h-[380px] flex-col items-center text-center"
          >
            <Tamo mood={step.mood} size={170} />
            {step.art && <p className="-mt-2 text-2xl tracking-widest">{step.art}</p>}
            <h2 className="mt-3 text-2xl font-black">{step.title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-forest-soft">{step.text}</p>
          </motion.div>
        </AnimatePresence>

        <div className="my-4 flex justify-center gap-1.5">
          {STEPS.map((_, k) => (
            <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-tamo' : 'w-2 bg-line'}`} />
          ))}
        </div>
        <div className="flex gap-2">
          {i > 0 && (
            <button onClick={() => setI(i - 1)} className="rounded-2xl bg-white px-5 py-3.5 font-bold text-forest-soft ring-1 ring-line">
              Voltar
            </button>
          )}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => (last ? onDone() : setI(i + 1))}
            className="flex-1 rounded-2xl bg-tamo py-3.5 text-lg font-extrabold text-white shadow-soft"
          >
            {last ? 'Começar!' : 'Próximo'}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
