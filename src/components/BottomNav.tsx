import { motion } from 'framer-motion'
import { NotebookPen, UserRound } from 'lucide-react'
import { TamoFace } from './TamoFace.tsx'

export type Tab = 'diario' | 'tamo' | 'perfil'

interface Props {
  tab: Tab
  onChange: (t: Tab) => void
  pending: number
}

export function BottomNav({ tab, onChange, pending }: Props) {
  const item = (id: Tab, label: string, icon: React.ReactNode) => {
    const active = tab === id
    return (
      <button
        onClick={() => onChange(id)}
        className={`relative flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold transition ${
          active ? 'text-forest' : 'text-muted'
        }`}
        aria-current={active ? 'page' : undefined}
      >
        {active && (
          <motion.span
            layoutId="nav-pill"
            className="absolute inset-x-3 inset-y-0 -z-10 rounded-2xl bg-tamo-soft"
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          />
        )}
        {icon}
        {label}
      </button>
    )
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-center pointer-events-none">
      <div className="pointer-events-auto relative flex w-full max-w-md items-end border-t border-line bg-white/90 px-2 pt-2 pb-safe backdrop-blur-md">
        {item('diario', 'Diário', <NotebookPen size={22} />)}
        <button
          onClick={() => onChange('tamo')}
          aria-label={pending ? `Tamo, ${pending} ${pending === 1 ? 'comidinha esperando' : 'comidinhas esperando'}` : 'Tamo'}
          className="relative -mt-7 flex flex-1 flex-col items-center gap-0.5 text-[11px] font-bold"
          aria-current={tab === 'tamo' ? 'page' : undefined}
        >
          <motion.span
            whileTap={{ scale: 0.9 }}
            className={`grid size-16 place-items-center rounded-full border-4 border-cream shadow-lift transition-colors ${
              tab === 'tamo' ? 'bg-tamo' : 'bg-tamo-soft'
            }`}
          >
            <TamoFace size={40} />
          </motion.span>
          {pending > 0 && (
            <span className="absolute top-0 right-[calc(50%-34px)] grid min-w-5 h-5 place-items-center rounded-full bg-peach px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
              {pending}
            </span>
          )}
          <span className={tab === 'tamo' ? 'text-forest' : 'text-muted'}>Tamo</span>
        </button>
        {item('perfil', 'Perfil', <UserRound size={22} />)}
      </div>
    </nav>
  )
}
