import { motion, useAnimationControls, type Transition } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'
import type { TamoMood } from '../lib/types.ts'

/**
 * O Tamo é montado em partes que se transformam (morph) em vez de serem
 * trocadas: boca, pálpebras, sobrancelhas, braços e cores animam de uma
 * expressão para outra. Em cima disso rodam três camadas de movimento:
 * respiração contínua, ações ociosas aleatórias por humor e reações
 * (comer, carinho, fome) disparadas pela tela.
 */

export type TamoReaction = 'idle' | 'eat' | 'pet' | 'hungry'

interface Props {
  mood: TamoMood
  reaction?: TamoReaction
  /** Muda a cada novo estímulo, para repetir a mesma reação (comer duas vezes seguidas). */
  pulse?: number
  /** Para onde olhar, de -1 a 1 em cada eixo. null = o Tamo decide sozinho. */
  look?: { x: number; y: number } | null
  /** Desliga ações ociosas (ex.: miniaturas). */
  calm?: boolean
  size?: number
  className?: string
}

/* ---------- paleta ---------- */

const EYE = '#1F4E55'
const PALETTE: Record<TamoMood, { top: string; bottom: string; line: string; limb: string; leafA: string; leafB: string; leafLine: string }> = {
  feliz: { top: '#A4EECF', bottom: '#3CC3B1', line: '#2A8C8C', limb: '#5BD0BE', leafA: '#C3E68A', leafB: '#6DB868', leafLine: '#5A9A4A' },
  gordinho: { top: '#ABF0D2', bottom: '#40CAB6', line: '#2A8C8C', limb: '#5BD0BE', leafA: '#C3E68A', leafB: '#6DB868', leafLine: '#5A9A4A' },
  doente: { top: '#C3DFD0', bottom: '#86BDB3', line: '#5D9A96', limb: '#9CC8BE', leafA: '#DCD49A', leafB: '#B3A465', leafLine: '#978950' },
  boost: { top: '#A4EECF', bottom: '#3CC3B1', line: '#2A8C8C', limb: '#5BD0BE', leafA: '#C3E68A', leafB: '#6DB868', leafLine: '#5A9A4A' },
}

/* ---------- corpo ---------- */

const BODY = {
  normal: 'M100 58 C133 58 150 88 150 122 C150 156 131 178 100 178 C69 178 50 156 50 122 C50 88 67 58 100 58 Z',
  chubby: 'M100 62 C141 62 159 92 159 127 C159 161 136 180 100 180 C64 180 41 161 41 127 C41 92 59 62 100 62 Z',
}

/* ---------- boca: sempre o mesmo formato de path, para poder morfar ---------- */

function mouth(lx: number, ly: number, rx: number, ry: number, up: number, low: number): string {
  const w = rx - lx
  return `M${lx} ${ly} C${lx + w * 0.25} ${ly + up} ${lx + w * 0.75} ${ry + up} ${rx} ${ry} C${lx + w * 0.75} ${ry + low} ${lx + w * 0.25} ${ly + low} ${lx} ${ly} Z`
}

type BrowKind = 'none' | 'angry' | 'sad' | 'up'
type Expr = {
  mouth: string
  tongue: number
  closed: boolean
  eyeRy: number
  /** Linha da pálpebra do olho esquerdo: [lado de fora, lado de dentro]. */
  lid: [number, number]
  brow: BrowKind
  cheek: number
}

const OPEN_LID: [number, number] = [84, 84]

const EXPR = {
  smile: { mouth: mouth(87, 113, 113, 113, 1, 18), tongue: 1, closed: false, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1 },
  grin: { mouth: mouth(89, 116, 111, 116, 4, 9), tongue: 0, closed: false, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1 },
  joy: { mouth: mouth(87, 113, 113, 113, 1, 19), tongue: 1, closed: true, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1.3 },
  giggle: { mouth: mouth(88, 114, 112, 114, 0, 14), tongue: 0.8, closed: true, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1.5 },
  gulp: { mouth: mouth(85, 110, 115, 110, -3, 28), tongue: 0.7, closed: false, eyeRy: 10, lid: OPEN_LID, brow: 'up', cheek: 1 },
  hungry: { mouth: mouth(86, 111, 114, 111, -2, 24), tongue: 1, closed: false, eyeRy: 10, lid: OPEN_LID, brow: 'up', cheek: 1.1 },
  chewA: { mouth: mouth(92, 119, 108, 119, 0, 8), tongue: 0, closed: true, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1.5 },
  chewB: { mouth: mouth(93, 121, 107, 121, 2, 4), tongue: 0, closed: true, eyeRy: 8.6, lid: OPEN_LID, brow: 'none', cheek: 1.6 },
  full: { mouth: mouth(95, 121, 105, 121, -5, 6), tongue: 0, closed: false, eyeRy: 7.6, lid: [90, 90], brow: 'none', cheek: 1.5 },
  sad: { mouth: mouth(90, 126, 110, 126, -9, -6), tongue: 0, closed: false, eyeRy: 7.2, lid: [97, 92], brow: 'sad', cheek: 0.7 },
  sick: { mouth: mouth(90, 126, 110, 126, -8, -5.5), tongue: 0, closed: false, eyeRy: 7, lid: [99, 95], brow: 'sad', cheek: 0.6 },
  suspicious: { mouth: mouth(91, 123, 109, 121, 0, 2.6), tongue: 0, closed: false, eyeRy: 8, lid: [96, 99], brow: 'angry', cheek: 0.9 },
  huff: { mouth: mouth(94, 122, 106, 122, -3, 5), tongue: 0, closed: true, eyeRy: 8, lid: OPEN_LID, brow: 'angry', cheek: 1.2 },
} satisfies Record<string, Expr>

type ExprKey = keyof typeof EXPR

const BROWS: Record<Exclude<BrowKind, 'none'>, string> = {
  angry: 'M69 88 Q79 90 89 96',
  sad: 'M69 93 Q78 88 87 85',
  up: 'M70 85 Q79 79 88 83',
}

const mirrorPath = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(200 - Number(x)).toFixed(1)} ${y}`)

/* ---------- braços: Q de ombro até a mão, morfando entre poses ---------- */

type Pose = 'down' | 'raised' | 'waveA' | 'waveB' | 'reach' | 'belly' | 'droop' | 'cheer' | 'hold'

function armD(pose: Pose, s: number, side: 'l' | 'r'): string {
  const P: Record<Pose, number[]> = {
    down: [s, 126, s - 14, 136, s - 12, 156],
    raised: [s, 126, s - 20, 121, s - 24, 99],
    waveA: [s, 126, s - 24, 118, s - 30, 100],
    waveB: [s, 126, s - 14, 116, s - 12, 96],
    reach: [s, 124, s - 18, 112, s - 10, 100],
    belly: [s, 128, s - 4, 150, s + 16, 149],
    droop: [s, 128, s - 7, 145, s - 3, 162],
    cheer: [s, 124, s - 22, 108, s - 16, 88],
    hold: [s, 126, s - 18, 122, s - 24, 107],
  }
  const [a, b, c, d, e, f] = P[pose]
  const x = (v: number) => (side === 'l' ? v : 200 - v)
  return `M${x(a)} ${b} Q${x(c)} ${d} ${x(e)} ${f}`
}

/* ---------- ações ociosas por humor ---------- */

type IdleAction = 'none' | 'wave' | 'hop' | 'look' | 'stretch' | 'rub' | 'wobble' | 'shiver' | 'sigh' | 'tap' | 'huff'

const IDLE_BY_MOOD: Record<TamoMood, IdleAction[]> = {
  feliz: ['wave', 'hop', 'look', 'stretch', 'wave', 'look'],
  gordinho: ['rub', 'wobble', 'look', 'rub'],
  doente: ['shiver', 'look', 'sigh', 'shiver'],
  boost: ['tap', 'look', 'huff', 'tap'],
}

/* ---------- peças decorativas ---------- */

function Sparkle({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <motion.path
      d={`M${x} ${y - 9 * s} Q${x + 1.5 * s} ${y - 1.5 * s} ${x + 9 * s} ${y} Q${x + 1.5 * s} ${y + 1.5 * s} ${x} ${y + 9 * s} Q${x - 1.5 * s} ${y + 1.5 * s} ${x - 9 * s} ${y} Q${x - 1.5 * s} ${y - 1.5 * s} ${x} ${y - 9 * s} Z`}
      fill="#F8C94A"
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0.6, 1.1, 0.6], opacity: [0.55, 1, 0.55] }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 1.8, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  )
}

function Star({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 ? r * 0.48 : r
    return `${cx + Math.cos(a) * rad},${cy + Math.sin(a) * rad}`
  }).join(' ')
  return <polygon points={pts} fill="#FFD166" stroke="#F4B73F" strokeWidth={2.5} strokeLinejoin="round" />
}

const SPRING: Transition = { type: 'spring', stiffness: 170, damping: 16 }
const SOFT: Transition = { type: 'spring', stiffness: 120, damping: 15 }

/* ---------- o Tamo ---------- */

export function Tamo({ mood, reaction = 'idle', pulse = 0, look = null, calm = false, size = 220, className }: Props) {
  const uid = useId().replace(/:/g, '')
  const c = PALETTE[mood]
  const chubby = mood === 'gordinho'

  const [action, setAction] = useState<IdleAction>('none')
  const [idleLook, setIdleLook] = useState({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)
  const [eatPhase, setEatPhase] = useState<null | 'gulp' | 'chewA' | 'chewB' | 'joy'>(null)

  const popCtl = useAnimationControls()
  const reactCtl = useAnimationControls()
  const prevMood = useRef(mood)

  /* Piscar, num ritmo irregular. */
  useEffect(() => {
    let t: number
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true)
        window.setTimeout(() => setBlink(false), 130)
        loop()
      }, 2200 + Math.random() * 3200)
    }
    loop()
    return () => window.clearTimeout(t)
  }, [])

  /* Ações ociosas: só quando ninguém está interagindo. */
  const busy = reaction !== 'idle' || look !== null || calm
  useEffect(() => {
    if (busy) {
      setAction('none')
      return
    }
    let t: number
    let end: number
    const schedule = () => {
      t = window.setTimeout(
        () => {
          const options = IDLE_BY_MOOD[mood]
          const next = options[Math.floor(Math.random() * options.length)]
          setAction(next)
          if (next === 'look') setIdleLook({ x: Math.random() > 0.5 ? 1 : -1, y: Math.random() * 0.8 - 0.5 })
          if (next === 'huff') setIdleLook({ x: -1, y: -0.3 })
          end = window.setTimeout(() => {
            setAction('none')
            setIdleLook({ x: 0, y: 0 })
            schedule()
          }, next === 'wave' ? 2000 : 1600)
        },
        2600 + Math.random() * 3200,
      )
    }
    schedule()
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(end)
    }
  }, [busy, mood])

  /* Troca de humor: um "pop" de transformação. */
  useEffect(() => {
    if (prevMood.current === mood) return
    prevMood.current = mood
    popCtl.start({ scale: [1, 0.84, 1.12, 0.97, 1], rotate: [0, -7, 6, -2, 0], transition: { duration: 0.75 } })
  }, [mood, popCtl])

  /* Reações disparadas pela tela. */
  useEffect(() => {
    const timers: number[] = []
    if (reaction === 'eat') {
      setEatPhase('gulp')
      reactCtl.start({ scaleY: [1, 1.1, 0.9, 1.03, 1], scaleX: [1, 0.94, 1.08, 0.99, 1], transition: { duration: 0.55 } })
      let chew = 0
      timers.push(
        window.setTimeout(() => {
          const id = window.setInterval(() => {
            chew++
            setEatPhase(chew % 2 ? 'chewA' : 'chewB')
            reactCtl.start({ scaleY: chew % 2 ? 0.97 : 1.02, transition: { duration: 0.12 } })
          }, 150)
          timers.push(id)
          timers.push(
            window.setTimeout(() => {
              window.clearInterval(id)
              setEatPhase('joy')
              reactCtl.start({ y: [0, -26, 0, -8, 0], scaleY: [1, 1.06, 0.92, 1.02, 1], transition: { duration: 0.7 } })
            }, 800),
          )
        }, 260),
      )
      timers.push(window.setTimeout(() => setEatPhase(null), 1850))
    } else if (reaction === 'pet') {
      setEatPhase(null)
      reactCtl.start({ rotate: [0, -7, 7, -5, 5, -2, 0], scaleY: [1, 0.96, 1.04, 0.98, 1], transition: { duration: 1 } })
    } else if (reaction === 'hungry') {
      setEatPhase(null)
      reactCtl.start({ scaleY: 1.05, scaleX: 0.97, y: -4, transition: SPRING })
    } else {
      setEatPhase(null)
      reactCtl.start({ scaleY: 1, scaleX: 1, y: 0, rotate: 0, transition: SPRING })
    }
    return () => timers.forEach((t) => (window.clearTimeout(t), window.clearInterval(t)))
  }, [reaction, pulse, reactCtl])

  /* ---- decide expressão, poses e olhar ---- */

  const baseExpr: ExprKey = mood === 'feliz' ? 'smile' : mood === 'gordinho' ? 'full' : mood === 'doente' ? 'sick' : 'suspicious'
  let exprKey: ExprKey = baseExpr
  if (eatPhase) exprKey = eatPhase === 'joy' ? 'joy' : eatPhase
  else if (reaction === 'pet') exprKey = mood === 'doente' ? 'grin' : 'giggle'
  else if (reaction === 'hungry') exprKey = 'hungry'
  else if (action === 'sigh') exprKey = 'sad'
  else if (action === 'huff') exprKey = 'huff'
  else if (action === 'stretch') exprKey = 'joy'
  const e: Expr = EXPR[exprKey]

  const holds = mood === 'gordinho' || mood === 'boost'
  const sL = chubby ? 48 : 56
  const sR = 200 - sL

  let leftPose: Pose =
    mood === 'feliz' ? 'raised' : mood === 'gordinho' ? 'belly' : mood === 'doente' ? 'droop' : 'belly'
  let rightPose: Pose = holds ? 'hold' : mood === 'doente' ? 'droop' : 'down'
  let wave = false

  if (eatPhase === 'gulp' || reaction === 'hungry') {
    leftPose = 'reach'
    if (!holds) rightPose = 'reach'
  } else if (eatPhase === 'chewA' || eatPhase === 'chewB') {
    leftPose = 'belly'
    if (!holds) rightPose = 'belly'
  } else if (eatPhase === 'joy' || reaction === 'pet' || action === 'stretch') {
    leftPose = 'cheer'
    if (!holds) rightPose = 'cheer'
  } else if (action === 'wave') {
    wave = true
  } else if (action === 'rub') {
    leftPose = 'belly'
  }

  const lookNow = look ?? (mood === 'boost' && action === 'none' ? { x: 0.9, y: 0 } : idleLook)
  const px = Math.max(-1, Math.min(1, lookNow.x)) * 3.2
  const py = Math.max(-1, Math.min(1, lookNow.y)) * 2.6

  const leftArm = wave ? [armD('waveA', sL, 'l'), armD('waveB', sL, 'l')] : armD(leftPose, sL, 'l')
  const rightArm = armD(rightPose, sL, 'r') // armD espelha o ombro esquerdo
  const armTransition: Transition = wave
    ? { duration: 0.32, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
    : SOFT

  /* movimento ocioso do corpo */
  const idleBody =
    action === 'hop'
      ? { y: [0, -18, 0, -7, 0], x: 0, rotate: 0, transition: { duration: 0.9 } }
      : action === 'wobble'
        ? { rotate: [0, -5, 5, -3, 3, 0], y: 0, x: 0, transition: { duration: 1.3 } }
        : action === 'shiver'
          ? { x: [0, -1.6, 1.6, -1.6, 1.6, -1, 1, 0], y: 0, rotate: 0, transition: { duration: 0.9 } }
          : action === 'huff'
            ? { rotate: [0, -4, 0], y: [0, -3, 0], x: 0, transition: { duration: 0.6 } }
            : { y: 0, x: 0, rotate: 0, transition: SOFT }

  const breath =
    mood === 'doente'
      ? { scaleY: [1, 0.982, 1], scaleX: [1, 1.01, 1], transition: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' as const } }
      : mood === 'gordinho'
        ? { scaleY: [1, 1.03, 1], scaleX: [1, 0.985, 1], transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const } }
        : { scaleY: [1, 1.028, 1], scaleX: [1, 0.99, 1], transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const } }

  const leafRotate = mood === 'doente' ? 34 : action === 'shiver' ? 30 : 0
  const showSparkles = (mood === 'feliz' && reaction !== 'hungry') || eatPhase === 'joy' || reaction === 'pet'
  const lidL = e.closed ? OPEN_LID : e.lid
  const lidPath = (outer: number, inner: number) => `M66 80 L92 80 L92 ${inner} L66 ${outer} Z`

  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className={className} role="img" aria-label={`Tamo está ${mood}`} overflow="visible">
      <defs>
        <linearGradient id={`b${uid}`} gradientUnits="userSpaceOnUse" x1="90" y1="58" x2="110" y2="182">
          <motion.stop offset="0" initial={false} animate={{ stopColor: c.top }} transition={{ duration: 0.6 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: c.bottom }} transition={{ duration: 0.6 }} />
        </linearGradient>
        <linearGradient id={`l${uid}`} x1="0" y1="0" x2="1" y2="1">
          <motion.stop offset="0" initial={false} animate={{ stopColor: c.leafA }} transition={{ duration: 0.6 }} />
          <motion.stop offset="1" initial={false} animate={{ stopColor: c.leafB }} transition={{ duration: 0.6 }} />
        </linearGradient>
        <clipPath id={`m${uid}`}>
          <motion.path initial={false} animate={{ d: e.mouth }} transition={SPRING} />
        </clipPath>
      </defs>

      {/* sombra no chão: encolhe quando ele sobe */}
      <motion.ellipse
        cx={100}
        cy={199}
        ry={6.5}
        fill="#2A8C8C"
        opacity={0.16}
        initial={false}
        animate={{ rx: action === 'hop' || eatPhase === 'joy' ? [chubby ? 62 : 52, 36, chubby ? 62 : 52] : chubby ? 62 : 52 }}
        transition={{ duration: 0.8 }}
      />

      <motion.g animate={popCtl} style={{ transformBox: 'view-box', transformOrigin: '100px 196px' }}>
        <motion.g animate={idleBody} style={{ transformBox: 'view-box', transformOrigin: '100px 196px' }}>
          <motion.g animate={reactCtl} style={{ transformBox: 'view-box', transformOrigin: '100px 196px' }}>
            {/* pernas */}
            <g stroke={c.line} strokeWidth={2.6} strokeLinejoin="round" fill={c.limb}>
              <motion.path
                initial={false}
                animate={{
                  d: chubby
                    ? 'M64 170 L60 190 Q56 196 66 196 L86 196 Q95 194 90 186 L88 172 Z'
                    : 'M70 170 L66 190 Q62 196 72 196 L90 196 Q95 194 90 186 L88 172 Z',
                }}
                transition={SOFT}
              />
              <motion.g
                style={{ transformBox: 'view-box', transformOrigin: '120px 172px' }}
                animate={action === 'tap' ? { rotate: [0, -12, 0, -12, 0, -12, 0] } : { rotate: 0 }}
                transition={{ duration: 1.2 }}
              >
                <motion.path
                  initial={false}
                  animate={{
                    d: chubby
                      ? 'M136 170 L140 190 Q144 196 134 196 L114 196 Q105 194 110 186 L112 172 Z'
                      : 'M130 170 L134 190 Q138 196 128 196 L110 196 Q105 194 110 186 L112 172 Z',
                  }}
                  transition={SOFT}
                />
              </motion.g>
            </g>

            {/* respiração: corpo, rosto e braços juntos */}
            <motion.g animate={breath} style={{ transformBox: 'view-box', transformOrigin: '100px 180px' }}>

              {/* folhinhas */}
              <motion.g
                style={{ transformBox: 'view-box', transformOrigin: '100px 62px' }}
                animate={reaction === 'pet' ? { rotate: [0, -14, 12, -6, 0] } : { rotate: [leafRotate - 4, leafRotate + 4, leafRotate - 4] }}
                transition={reaction === 'pet' ? { duration: 0.9 } : { duration: mood === 'doente' ? 5 : 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path d="M100 64 C97 56 99 50 101 45" stroke={c.leafLine} strokeWidth={6.5} strokeLinecap="round" fill="none" />
                <path d="M100 64 C97 56 99 50 101 45" stroke={c.leafB} strokeWidth={3.4} strokeLinecap="round" fill="none" />
                <g stroke={c.leafLine} strokeWidth={2.2} strokeLinejoin="round" fill={`url(#l${uid})`}>
                  <motion.path
                    d="M100 47 C93 31 76 28 69 33 C70 46 85 54 100 47 Z"
                    style={{ transformBox: 'view-box', transformOrigin: '100px 47px' }}
                    animate={{ rotate: mood === 'doente' ? -18 : eatPhase === 'joy' ? [0, -16, 0] : 0 }}
                    transition={SOFT}
                  />
                  <motion.path
                    d="M102 46 C106 28 124 22 133 27 C131 43 117 53 102 46 Z"
                    style={{ transformBox: 'view-box', transformOrigin: '102px 46px' }}
                    animate={{ rotate: mood === 'doente' ? 22 : eatPhase === 'joy' ? [0, 16, 0] : 0 }}
                    transition={SOFT}
                  />
                </g>
                <path d="M97 46 C88 41 80 37 74 35" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} strokeLinecap="round" fill="none" />
                <path d="M106 44 C113 38 122 32 128 29" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} strokeLinecap="round" fill="none" />
              </motion.g>

              {/* corpo */}
              <motion.path
                initial={false}
                animate={{ d: chubby ? BODY.chubby : BODY.normal }}
                transition={SOFT}
                fill={`url(#b${uid})`}
                stroke={c.line}
                strokeWidth={2.8}
                strokeLinejoin="round"
              />
              <ellipse cx={80} cy={78} rx={11} ry={6.5} fill="#fff" opacity={0.45} transform="rotate(-28 80 78)" />
              <ellipse cx={66} cy={92} rx={3} ry={2.2} fill="#fff" opacity={0.4} transform="rotate(-28 66 92)" />
              <motion.ellipse cx={100} cy={152} initial={false} animate={{ rx: chubby ? 44 : 0, ry: chubby ? 22 : 0 }} transition={SOFT} fill="#fff" opacity={0.16} />

              {/* braço esquerdo */}
              <motion.path initial={false} animate={{ d: leftArm }} transition={armTransition} stroke={c.line} strokeWidth={17} strokeLinecap="round" fill="none" />
              <motion.path initial={false} animate={{ d: leftArm }} transition={armTransition} stroke={c.limb} strokeWidth={12} strokeLinecap="round" fill="none" />

              {/* braço direito */}
              <motion.path initial={false} animate={{ d: rightArm }} transition={SOFT} stroke={c.line} strokeWidth={17} strokeLinecap="round" fill="none" />
              <motion.path initial={false} animate={{ d: rightArm }} transition={SOFT} stroke={c.limb} strokeWidth={12} strokeLinecap="round" fill="none" />

              {/* bochechas */}
              {[chubby ? 62 : 68, chubby ? 138 : 132].map((cx) => (
                <motion.ellipse
                  key={cx}
                  cy={114}
                  initial={false}
                  animate={{ cx, rx: 8.5 * e.cheek, ry: 5.2 * Math.min(e.cheek, 1.35) }}
                  transition={SPRING}
                  fill="#FF9F8E"
                  opacity={mood === 'doente' ? 0.4 : 0.8}
                />
              ))}

              {/* olhos abertos (seguem o olhar e piscam) */}
              <motion.g initial={false} animate={{ opacity: e.closed ? 0 : 1 }} transition={{ duration: 0.12 }}>
                {[79, 121].map((cx) => (
                  <motion.g
                    key={cx}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    animate={{ scaleY: blink ? 0.1 : 1, x: px, y: py }}
                    transition={{ scaleY: { duration: 0.07 }, default: SPRING }}
                  >
                    <motion.ellipse cx={cx} cy={101} rx={7.2} initial={false} animate={{ ry: e.eyeRy }} transition={SPRING} fill={EYE} />
                    <circle cx={cx - 2.5} cy={97.5} r={2.6} fill="#fff" />
                    <circle cx={cx + 3.5} cy={105} r={1.3} fill="#4AA39C" />
                  </motion.g>
                ))}
              </motion.g>

              {/* pálpebras com a cor do corpo */}
              <motion.path initial={false} animate={{ d: lidPath(lidL[0], lidL[1]) }} transition={SPRING} fill={`url(#b${uid})`} />
              <motion.path initial={false} animate={{ d: mirrorPath(lidPath(lidL[0], lidL[1])) }} transition={SPRING} fill={`url(#b${uid})`} />

              {/* olhos fechados ^^ */}
              <motion.g initial={false} animate={{ opacity: e.closed ? 1 : 0 }} transition={{ duration: 0.12 }} stroke={EYE} strokeWidth={4} strokeLinecap="round" fill="none">
                <path d="M71 102 Q79 93 87 102" />
                <path d="M113 102 Q121 93 129 102" />
              </motion.g>

              {/* sobrancelhas */}
              {(['l', 'r'] as const).map((side) => {
                const d = BROWS[e.brow === 'none' ? 'up' : e.brow]
                return (
                  <motion.path
                    key={side}
                    initial={false}
                    animate={{ d: side === 'l' ? d : mirrorPath(d), opacity: e.brow === 'none' ? 0 : 1 }}
                    transition={SPRING}
                    stroke={EYE}
                    strokeWidth={3.3}
                    strokeLinecap="round"
                    fill="none"
                  />
                )
              })}

              {/* boca + língua recortada pela boca */}
              <motion.path initial={false} animate={{ d: e.mouth }} transition={SPRING} fill="#2B6A6B" stroke="#1F4E55" strokeWidth={2.2} strokeLinejoin="round" />
              <g clipPath={`url(#m${uid})`}>
                <motion.ellipse cx={100} cy={130} rx={9} ry={6} fill="#F28F82" initial={false} animate={{ opacity: e.tongue }} transition={{ duration: 0.15 }} />
              </g>

              {/* acessórios por humor, na mão direita */}
              <motion.g
                initial={false}
                animate={{ opacity: mood === 'gordinho' ? 1 : 0, scale: mood === 'gordinho' ? 1 : 0.3 }}
                transition={SPRING}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                <g transform={`translate(${sR + 24} 98) rotate(12)`}>
                  <path d="M0 -10 C-12 -12 -16 2 -10 12 C-6 18 -2 22 0 24 C2 22 6 18 10 12 C16 2 12 -12 0 -10 Z" fill="#EF476F" />
                  <circle cx={-4} cy={2} r={1.3} fill="#FFE5A0" />
                  <circle cx={4} cy={6} r={1.3} fill="#FFE5A0" />
                  <circle cx={0} cy={13} r={1.3} fill="#FFE5A0" />
                  <path d="M-8 -11 L0 -6 L8 -11 L4 -16 L0 -12 L-4 -16 Z" fill="#52B788" />
                </g>
              </motion.g>
              <motion.g
                initial={false}
                animate={{ opacity: mood === 'boost' ? 1 : 0, scale: mood === 'boost' ? 1 : 0.3, rotate: mood === 'boost' ? [-7, 7, -7] : 0 }}
                transition={{ opacity: SPRING, scale: SPRING, rotate: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                <Star cx={sR + 24} cy={96} r={19} />
              </motion.g>
              <motion.g initial={false} animate={{ opacity: mood === 'doente' ? 1 : 0, y: mood === 'doente' ? 0 : -16 }} transition={SPRING}>
                <g transform="rotate(-18 76 62)">
                  <rect x={54} y={52} width={46} height={24} rx={12} fill="#A0D2EB" stroke="#6FA8C4" strokeWidth={2} />
                  <rect x={60} y={56} width={14} height={5} rx={2.5} fill="#fff" opacity={0.6} />
                  <rect x={96} y={58} width={10} height={12} rx={3} fill="#E5989B" />
                </g>
                <motion.path
                  d="M146 92 C146 92 140 100 140 104 A6 6 0 0 0 152 104 C152 100 146 92 146 92 Z"
                  fill="#A0D2EB"
                  animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                />
              </motion.g>
            </motion.g>
          </motion.g>
        </motion.g>
      </motion.g>

      {/* bufada de vapor quando contrariado */}
      {action === 'huff' && (
        <motion.g initial={{ opacity: 0, x: 0 }} animate={{ opacity: [0, 0.8, 0], x: -16 }} transition={{ duration: 0.9 }}>
          <circle cx={58} cy={92} r={4} fill="#fff" stroke="#BFD9D5" strokeWidth={1.5} />
          <circle cx={50} cy={88} r={3} fill="#fff" stroke="#BFD9D5" strokeWidth={1.5} />
        </motion.g>
      )}
      {/* suspiro quando doente */}
      {action === 'sigh' && (
        <motion.text x={128} y={74} fontSize={14} fill="#5D9A96" fontWeight={800} initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: -14 }} transition={{ duration: 1.5 }}>
          ai…
        </motion.text>
      )}
      {/* gotinha de "nham" quando com fome */}
      {reaction === 'hungry' && (
        <motion.path
          d="M110 128 C110 128 106 134 106 137 A4 4 0 0 0 114 137 C114 134 110 128 110 128 Z"
          fill="#A0D2EB"
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 1], y: [0, 6, 8] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}

      {showSparkles && (
        <g>
          <Sparkle x={42} y={70} s={1.1} />
          <Sparkle x={62} y={46} s={0.65} delay={0.6} />
          <Sparkle x={24} y={112} s={0.7} delay={1.1} />
          <Sparkle x={176} y={92} s={0.75} delay={0.3} />
        </g>
      )}
    </svg>
  )
}
