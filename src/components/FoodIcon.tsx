import { Apple, Candy, Coffee, Soup, UtensilsCrossed, Moon, type LucideIcon } from 'lucide-react'
import type { Meal } from '../lib/types.ts'

export function foodIcon(meal: Pick<Meal, 'name' | 'isExtra' | 'time'>): LucideIcon {
  if (meal.isExtra) return Candy
  const n = meal.name.toLowerCase()
  if (n.includes('café') || n.includes('cafe') || n.includes('manhã')) return Coffee
  if (n.includes('lanche') || n.includes('colação') || n.includes('fruta')) return Apple
  if (n.includes('jantar') || n.includes('janta')) return Soup
  if (n.includes('ceia')) return Moon
  return UtensilsCrossed
}
