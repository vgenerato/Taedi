import { Flame } from 'lucide-react'

export function StreakBadge({ streak, compact = false }: { streak: number; compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-peach-soft font-extrabold text-[#C76A00] ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
      }`}
      title="Sequência de dias"
    >
      <Flame size={compact ? 14 : 16} className={streak > 0 ? 'fill-peach text-peach' : 'text-muted'} />
      {streak} {streak === 1 ? 'dia' : 'dias'}
    </span>
  )
}
