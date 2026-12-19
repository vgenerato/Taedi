import { motion } from 'framer-motion'
import { useMemo } from 'react'

const COLORS = ['#FFD166', '#2EC4B6', '#FF9F1C', '#FF8FA3', '#52B788']

/** Estrelinhas que explodem a partir do centro. Troque a `key` para disparar de novo. */
export function Burst({ count = 14, spread = 110, className = '' }: { count?: number; spread?: number; className?: string }) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
        const dist = spread * (0.55 + Math.random() * 0.45)
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 20,
          size: 8 + Math.random() * 10,
          color: COLORS[i % COLORS.length],
          star: i % 3 !== 0,
          rotate: Math.random() * 180,
        }
      }),
    [count, spread],
  )
  return (
    <div className={`pointer-events-none absolute inset-0 grid place-items-center ${className}`} aria-hidden="true">
      {parts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0.8], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ width: p.size, height: p.size }}
        >
          {p.star ? (
            <svg viewBox="0 0 20 20" width={p.size} height={p.size}>
              <path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0 Z" fill={p.color} />
            </svg>
          ) : (
            <span className="block size-full rounded-full" style={{ background: p.color }} />
          )}
        </motion.span>
      ))}
    </div>
  )
}
