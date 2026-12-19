import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav.tsx'
import { Onboarding } from './components/Onboarding.tsx'
import { Toaster } from './components/Toast.tsx'
import { act } from './lib/actions.ts'
import { today, type ISODate } from './lib/date.ts'
import { getLog, pendingFood } from './lib/rules.ts'
import { useAppState } from './lib/store.ts'
import { DiaryScreen } from './screens/DiaryScreen.tsx'
import { ProfileScreen } from './screens/ProfileScreen.tsx'
import { TamoScreen } from './screens/TamoScreen.tsx'

const ORDER: Tab[] = ['diario', 'tamo', 'perfil']

export default function App() {
  const state = useAppState()
  const [tab, setTab] = useState<Tab>('diario')
  const [prev, setPrev] = useState<Tab>('diario')
  const [date, setDate] = useState<ISODate>(today())
  const [tutorial, setTutorial] = useState(!state.userProfile.onboardingCompleted)
  const [, setTick] = useState(0)

  /* Virada do dia com o app aberto: volta o diário para o novo "hoje". */
  useEffect(() => {
    let current = today()
    const id = window.setInterval(() => {
      if (today() !== current) {
        setDate((d) => (d === current ? today() : d))
        current = today()
        setTick((t) => t + 1)
      }
    }, 30_000)
    return () => window.clearInterval(id)
  }, [])

  const go = (t: Tab) => {
    setPrev(tab)
    setTab(t)
    window.scrollTo({ top: 0 })
  }
  const dir = ORDER.indexOf(tab) >= ORDER.indexOf(prev) ? 1 : -1
  const pending = pendingFood(getLog(state, today())).length

  const finishTutorial = () => {
    act.updateProfile({ onboardingCompleted: true })
    setTutorial(false)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md overflow-x-hidden px-4 pt-safe pb-32">
      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.main
          key={tab}
          custom={dir}
          initial={{ opacity: 0, x: 24 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 * dir }}
          transition={{ duration: 0.18 }}
          className="pt-2"
        >
          {tab === 'diario' && <DiaryScreen key={date} date={date} setDate={setDate} />}
          {tab === 'tamo' && <TamoScreen />}
          {tab === 'perfil' && (
            <ProfileScreen
              onOpenDay={(d) => {
                setDate(d)
                go('diario')
              }}
              onTutorial={() => setTutorial(true)}
            />
          )}
        </motion.main>
      </AnimatePresence>

      <BottomNav tab={tab} onChange={go} pending={pending} />
      <AnimatePresence>{tutorial && <Onboarding onDone={finishTutorial} />}</AnimatePresence>
      <Toaster />
    </div>
  )
}
