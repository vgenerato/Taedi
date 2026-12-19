import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  accent?: 'tamo' | 'peach' | 'boost'
}

const ACCENT = { tamo: 'bg-tamo', peach: 'bg-peach', boost: 'bg-boost' }

/** Folha que sobe do rodapé — o padrão de formulário do app. */
export function Sheet({ open, onClose, title, children, accent = 'tamo' }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            className="absolute inset-0 bg-forest/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="relative w-full max-w-md rounded-t-[2rem] bg-white px-5 pt-3 pb-safe shadow-lift max-h-[88dvh] overflow-y-auto"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            <div className={`mx-auto mb-3 h-1.5 w-10 rounded-full ${ACCENT[accent]} opacity-60`} />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">{title}</h2>
              <button
                onClick={onClose}
                className="grid size-9 place-items-center rounded-full bg-cream text-forest-soft active:scale-90 transition"
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
