import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { shortDayLabel } from '../lib/date.ts'
import type { WeightEntry } from '../lib/types.ts'

export function WeightChart({ data }: { data: WeightEntry[] }) {
  if (data.length < 2) {
    return (
      <div className="grid h-40 place-items-center rounded-2xl bg-cream text-center text-sm font-semibold text-muted">
        Registre pelo menos 2 pesos para ver a curva 📈
      </div>
    )
  }
  const values = data.map((d) => d.weightKg)
  const min = Math.floor(Math.min(...values) - 1)
  const max = Math.ceil(Math.max(...values) + 1)
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#EFE7DA" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDayLabel}
            tick={{ fontSize: 11, fill: '#8A958F', fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            minTickGap={16}
          />
          <YAxis
            domain={[min, max]}
            tick={{ fontSize: 11, fill: '#8A958F', fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={44}
          />
          <Tooltip
            formatter={(v) => [`${Number(v).toFixed(1)} kg`, 'Peso']}
            labelFormatter={(l) => shortDayLabel(String(l))}
            contentStyle={{ borderRadius: 16, border: 'none', boxShadow: '0 6px 24px -8px rgba(27,67,50,.25)', fontWeight: 700 }}
          />
          <Line
            type="monotone"
            dataKey="weightKg"
            stroke="#2EC4B6"
            strokeWidth={3.5}
            dot={{ r: 4.5, fill: '#fff', stroke: '#2EC4B6', strokeWidth: 3 }}
            animationDuration={700}
            activeDot={{ r: 7, fill: '#2EC4B6', stroke: '#fff', strokeWidth: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
