import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

type Msg = { id: number; text: string }
let push: ((text: string) => void) | null = null

export function toast(text: string) {
  push?.(text)
}

export function Toaster() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  useEffect(() => {
    push = (text) => {
      const id = Date.now() + Math.random()
      setMsgs((m) => [...m.slice(-2), { id, text }])
      window.setTimeout(() => setMsgs((m) => m.filter((x) => x.id !== id)), 2600)
    }
    return () => {
      push = null
    }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 pt-safe px-4">
      <AnimatePresence>
        {msgs.map((m) => (
          <motion.div
            key={m.id}
            layout
            initial={{ y: -30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white shadow-lift"
          >
            {m.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
