import { Download, GraduationCap, Pencil, Plus, RotateCcw, Smartphone, Trash2, Upload, X } from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import { Calendar } from '../components/Calendar.tsx'
import { Sheet } from '../components/Sheet.tsx'
import { StreakBadge } from '../components/StreakBadge.tsx'
import { Tamo } from '../components/Tamo.tsx'
import { toast } from '../components/Toast.tsx'
import { act, eraseAll, replaceAll, resetToSeed } from '../lib/actions.ts'
import { shortDayLabel, today, type ISODate } from '../lib/date.ts'
import { useInstall } from '../lib/install.ts'
import { currentStreak, getLog, latestWeight, tamoMood } from '../lib/rules.ts'
import { exportJSON, parseImport } from '../lib/storage.ts'
import { useAppState } from '../lib/store.ts'

/* recharts é pesado: só carrega quando o Perfil abre. */
const WeightChart = lazy(() => import('../components/WeightChart.tsx').then((m) => ({ default: m.WeightChart })))

const field = 'w-full rounded-2xl border-2 border-line bg-cream px-4 py-3 font-semibold outline-none focus:border-tamo'

export function ProfileScreen({ onOpenDay, onTutorial }: { onOpenDay: (d: ISODate) => void; onTutorial: () => void }) {
  const state = useAppState()
  const { userProfile: p } = state
  const t = today()
  const log = getLog(state, t)
  const streak = currentStreak(state)
  const { latest, first, sorted } = latestWeight(state)
  const [editOpen, setEditOpen] = useState(false)
  const [weightOpen, setWeightOpen] = useState(false)
  const [showList, setShowList] = useState(false)

  const status =
    log.dietCompleted === true
      ? { text: 'Dieta cumprida hoje', cls: 'bg-tamo-soft text-tamo-dark' }
      : log.boostUsed
        ? { text: 'Hoje salvo com boost', cls: 'bg-boost-soft text-[#B8860B]' }
        : log.dietCompleted === false
          ? { text: 'Hoje não rolou', cls: 'bg-cream text-forest-soft' }
          : { text: 'Dia em andamento', cls: 'bg-cream text-forest-soft' }

  const diff = latest && first && latest.id !== first.id ? latest.weightKg - first.weightKg : null

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black tracking-tight">Perfil</h1>

      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-tamo to-[#3FD4C4] p-5 text-white shadow-lift">
        <div className="absolute -right-6 -bottom-8 opacity-90">
          <Tamo mood={tamoMood(state, t)} size={130} calm />
        </div>
        <div className="relative max-w-[64%]">
          <p className="text-sm font-semibold text-white/80">Olá,</p>
          <h2 className="truncate text-2xl font-black">{p.name || 'Sem nome'}</h2>
          <p className="mt-1 text-[15px] font-semibold text-white/90">🎯 {p.goal || 'Defina seu objetivo'}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${status.cls}`}>{status.text}</span>
            <StreakBadge streak={streak} compact />
          </div>
        </div>
        <button
          onClick={() => setEditOpen(true)}
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full bg-white/25 backdrop-blur active:scale-90 transition"
          aria-label="Editar perfil"
        >
          <Pencil size={16} />
        </button>
      </section>

      <div>
        <h2 className="mb-2 px-1 text-lg font-extrabold">Constância</h2>
        <Calendar onPick={onOpenDay} />
      </div>

      <section className="rounded-[1.75rem] bg-white p-4 shadow-soft">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold">Peso</h2>
            {latest ? (
              <>
                <p className="font-display text-4xl font-black text-forest">
                  {latest.weightKg.toFixed(1).replace('.', ',')} <span className="text-xl text-muted">kg</span>
                </p>
                <p className="text-xs font-semibold text-muted">
                  em {shortDayLabel(latest.date)}
                  {diff !== null && (
                    <span className={`block font-extrabold ${diff <= 0 ? 'text-tamo-dark' : 'text-peach'}`}>
                      {diff <= 0 ? '▼' : '▲'} {Math.abs(diff).toFixed(1).replace('.', ',')} kg desde o início
                    </span>
                  )}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">Nenhum peso registrado ainda.</p>
            )}
          </div>
          <button
            onClick={() => setWeightOpen(true)}
            className="flex shrink-0 items-center gap-1 rounded-full bg-tamo px-3.5 py-2 text-sm font-extrabold text-white shadow-soft active:scale-95 transition"
          >
            <Plus size={16} /> Registrar Peso
          </button>
        </div>
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-cream" />}>
          <WeightChart data={sorted} />
        </Suspense>
        {sorted.length > 0 && (
          <button onClick={() => setShowList((s) => !s)} className="mt-2 text-sm font-bold text-tamo-dark">
            {showList ? 'Esconder registros' : `Ver registros (${sorted.length})`}
          </button>
        )}
        {showList && (
          <ul className="mt-2 divide-y divide-line">
            {[...sorted].reverse().map((w) => (
              <li key={w.id} className="flex items-center justify-between py-2 text-[15px]">
                <span className="font-semibold text-forest-soft">{shortDayLabel(w.date)}</span>
                <span className="flex items-center gap-2 font-extrabold">
                  {w.weightKg.toFixed(1).replace('.', ',')} kg
                  <button onClick={() => act.deleteWeight(w.id)} className="grid size-8 place-items-center rounded-full text-muted active:bg-cream" aria-label="Apagar registro">
                    <X size={16} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <DataCard onTutorial={onTutorial} />

      <ProfileSheet key={`p${editOpen}`} open={editOpen} onClose={() => setEditOpen(false)} />
      <WeightSheet key={`w${weightOpen}`} open={weightOpen} onClose={() => setWeightOpen(false)} last={latest?.weightKg} />
    </div>
  )
}

function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { userProfile } = useAppState()
  const [name, setName] = useState(userProfile.name)
  const [goal, setGoal] = useState(userProfile.goal)
  return (
    <Sheet open={open} onClose={onClose} title="Editar perfil">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          act.updateProfile({ name: name.trim(), goal: goal.trim() })
          toast('Perfil atualizado 💚')
          onClose()
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">Nome</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Como o Tamo te chama?" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">Objetivo</span>
          <input value={goal} onChange={(e) => setGoal(e.target.value)} className={field} placeholder="Ex.: Emagrecer 8kg" />
        </label>
        <button className="w-full rounded-2xl bg-tamo py-3.5 text-lg font-extrabold text-white shadow-soft active:scale-[0.98] transition">Salvar</button>
      </form>
    </Sheet>
  )
}

function WeightSheet({ open, onClose, last }: { open: boolean; onClose: () => void; last?: number }) {
  const [kg, setKg] = useState(last ? String(last).replace('.', ',') : '')
  const [date, setDate] = useState(today())
  const value = Number(kg.replace(',', '.'))
  const valid = Number.isFinite(value) && value >= 20 && value <= 400
  return (
    <Sheet open={open} onClose={onClose} title="Registrar peso">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          act.addWeight(date, Math.round(value * 10) / 10)
          toast('⚖️ Peso registrado!')
          onClose()
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">Peso (kg)</span>
          <input
            inputMode="decimal"
            value={kg}
            onChange={(e) => setKg(e.target.value.replace(/[^\d.,]/g, ''))}
            className={`${field} text-center font-display text-3xl font-black`}
            placeholder="78,5"
            autoFocus
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-forest-soft">Data</span>
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value || today())} className={field} />
        </label>
        <button
          disabled={!valid}
          className="w-full rounded-2xl bg-tamo py-3.5 text-lg font-extrabold text-white shadow-soft active:scale-[0.98] transition disabled:opacity-40"
        >
          Salvar peso
        </button>
      </form>
    </Sheet>
  )
}

function DataCard({ onTutorial }: { onTutorial: () => void }) {
  const state = useAppState()
  const fileRef = useRef<HTMLInputElement>(null)
  const { canInstall, installed, ios, install } = useInstall()
  const [confirm, setConfirm] = useState<null | 'seed' | 'erase'>(null)

  const doExport = () => {
    const blob = new Blob([exportJSON(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tamoleve-backup-${today()}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('📦 Backup exportado')
  }
  const doImport = async (file: File) => {
    try {
      replaceAll(parseImport(await file.text()))
      toast('✅ Backup importado')
    } catch (e) {
      toast(e instanceof Error && e.message.includes('TamoLeve') ? e.message : 'Não consegui ler esse arquivo 😕')
    }
  }

  const row = 'flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left font-bold active:bg-cream transition'
  return (
    <section className="rounded-[1.75rem] bg-white p-2 shadow-soft">
      <h2 className="px-3 pt-2 pb-1 text-sm font-extrabold text-muted">Seus dados & app</h2>
      {!installed && (canInstall || ios) && (
        <button className={row} onClick={() => (canInstall ? install() : toast('No Safari: Compartilhar → Adicionar à Tela de Início'))}>
          <Smartphone size={20} className="text-tamo-dark" /> Instalar na tela inicial
        </button>
      )}
      <button className={row} onClick={onTutorial}>
        <GraduationCap size={20} className="text-tamo-dark" /> Ver tutorial de novo
      </button>
      <button className={row} onClick={doExport}>
        <Download size={20} className="text-tamo-dark" /> Exportar backup (JSON)
      </button>
      <button className={row} onClick={() => fileRef.current?.click()}>
        <Upload size={20} className="text-tamo-dark" /> Importar backup
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) doImport(f)
          e.target.value = ''
        }}
      />
      <button className={row} onClick={() => setConfirm('seed')}>
        <RotateCcw size={20} className="text-muted" /> Restaurar dados de exemplo
      </button>
      <button className={`${row} text-red-500`} onClick={() => setConfirm('erase')}>
        <Trash2 size={20} /> Apagar todos os dados
      </button>
      <p className="px-3 pt-1 pb-2 text-xs text-muted">
        Tudo fica só neste aparelho. Exporte um backup de vez em quando — se o navegador limpar os dados, é ele que salva seu histórico.
      </p>

      <Sheet open={confirm !== null} onClose={() => setConfirm(null)} title={confirm === 'erase' ? 'Apagar tudo?' : 'Restaurar exemplo?'}>
        <p className="mb-4 text-forest-soft">
          {confirm === 'erase'
            ? 'Refeições, pesos, sequência e boosts deste aparelho serão apagados. Exporte um backup antes se quiser guardar.'
            : 'Seus registros atuais serão trocados pelos dados de exemplo. Exporte um backup antes se quiser guardar.'}
        </p>
        <div className="flex gap-2">
          <button onClick={() => setConfirm(null)} className="flex-1 rounded-2xl bg-cream py-3.5 font-bold">
            Cancelar
          </button>
          <button
            onClick={() => {
              if (confirm === 'erase') eraseAll()
              else resetToSeed()
              toast(confirm === 'erase' ? 'Dados apagados' : 'Dados de exemplo restaurados')
              setConfirm(null)
            }}
            className={`flex-1 rounded-2xl py-3.5 font-extrabold text-white ${confirm === 'erase' ? 'bg-red-500' : 'bg-tamo'}`}
          >
            {confirm === 'erase' ? 'Apagar' : 'Restaurar'}
          </button>
        </div>
      </Sheet>
    </section>
  )
}
