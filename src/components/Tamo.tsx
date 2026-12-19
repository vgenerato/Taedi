import { motion, type TargetAndTransition } from 'framer-motion'
import { useId } from 'react'
import type { TamoMood } from '../lib/types.ts'

export type TamoReaction = 'idle' | 'eat' | 'pet'

interface Props {
  mood: TamoMood
  reaction?: TamoReaction
  size?: number
  className?: string
}

const EYE = '#1F4E55'

const BODY = {
  normal: 'M100 58 C133 58 150 88 150 122 C150 156 131 178 100 178 C69 178 50 156 50 122 C50 88 67 58 100 58 Z',
  chubby: 'M100 62 C140 62 158 92 158 126 C158 160 136 180 100 180 C64 180 42 160 42 126 C42 92 60 62 100 62 Z',
}

const PALETTE: Record<TamoMood, { top: string; bottom: string; line: string; belly: string; leafA: string; leafB: string; leafLine: string }> = {
  feliz: { top: '#9DEBCB', bottom: '#3FC5B3', line: '#2A8C8C', belly: '#7FDDC8', leafA: '#BFE384', leafB: '#6DB868', leafLine: '#5A9A4A' },
  gordinho: { top: '#A2EDCD', bottom: '#3CC9B6', line: '#2A8C8C', belly: '#86E2CB', leafA: '#BFE384', leafB: '#6DB868', leafLine: '#5A9A4A' },
  doente: { top: '#B9DCCB', bottom: '#82BDB3', line: '#5D9A96', belly: '#A6CFC4', leafA: '#D6CF92', leafB: '#B5A667', leafLine: '#9A8B50' },
  boost: { top: '#9DEBCB', bottom: '#3FC5B3', line: '#2A8C8C', belly: '#7FDDC8', leafA: '#BFE384', leafB: '#6DB868', leafLine: '#5A9A4A' },
}

function Sparkle({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <motion.path
      d={`M${x} ${y - 9 * s} Q${x + 1.5 * s} ${y - 1.5 * s} ${x + 9 * s} ${y} Q${x + 1.5 * s} ${y + 1.5 * s} ${x} ${y + 9 * s} Q${x - 1.5 * s} ${y + 1.5 * s} ${x - 9 * s} ${y} Q${x - 1.5 * s} ${y - 1.5 * s} ${x} ${y - 9 * s} Z`}
      fill="#F8C94A"
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      animate={{ scale: [0.6, 1.1, 0.6], opacity: [0.55, 1, 0.55] }}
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

/** Braço: contorno escuro por baixo, cor do corpo por cima. */
function Arm({ d, fill, line, rotate }: { d: string; fill: string; line: string; rotate?: number[] }) {
  return (
    <motion.g
      style={{ transformBox: 'view-box', transformOrigin: '54px 124px' }}
      animate={rotate ? { rotate } : undefined}
      transition={rotate ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
    >
      <path d={d} stroke={line} strokeWidth={17} strokeLinecap="round" fill="none" />
      <path d={d} stroke={fill} strokeWidth={12} strokeLinecap="round" fill="none" />
    </motion.g>
  )
}

export function Tamo({ mood, reaction = 'idle', size = 220, className }: Props) {
  const uid = useId().replace(/:/g, '')
  const c = PALETTE[mood]
  const chubby = mood === 'gordinho'
  const eating = reaction === 'eat'
  const petted = reaction === 'pet'
  const closedEyes = eating || petted
  const mid = '#58D0BE'
  const armFill = mood === 'doente' ? '#8FC5BA' : mid

  const bodyAnim: TargetAndTransition = eating
    ? { y: [0, -28, 0, -10, 0], scaleY: [1, 1.06, 0.92, 1.02, 1], transition: { duration: 0.8 } }
    : petted
      ? { rotate: [0, -6, 6, -4, 4, 0], transition: { duration: 0.9 } }
      : mood === 'doente'
        ? { y: [0, 2, 0], scaleY: [1, 0.985, 1], transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } }
        : { y: [0, -3, 0], scaleY: [1, 1.025, 1], transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } }

  const waving = mood === 'feliz' && !eating
  const leftX = chubby ? 44 : 52
  const rightX = chubby ? 156 : 148

  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} className={className} role="img" aria-label={`Tamo está ${mood}`}>
      <defs>
        <linearGradient id={`b${uid}`} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0" stopColor={c.top} />
          <stop offset="1" stopColor={c.bottom} />
        </linearGradient>
        <linearGradient id={`l${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.leafA} />
          <stop offset="1" stopColor={c.leafB} />
        </linearGradient>
      </defs>

      {/* sombra no chão */}
      <motion.ellipse
        cx={100}
        cy={199}
        rx={chubby ? 62 : 52}
        ry={6.5}
        fill="#2A8C8C"
        opacity={0.16}
        animate={eating ? { rx: [52, 38, 52] } : undefined}
        transition={{ duration: 0.8 }}
      />

      <motion.g key={`${reaction}-${mood}`} style={{ transformBox: 'view-box', transformOrigin: '100px 196px' }} animate={bodyAnim}>
        {/* pernas */}
        <g stroke={c.line} strokeWidth={2.6} strokeLinejoin="round" fill={armFill}>
          <path d={`M${chubby ? 64 : 70} 170 L${chubby ? 60 : 66} 190 Q${chubby ? 56 : 62} 196 ${chubby ? 66 : 72} 196 L${chubby ? 86 : 90} 196 Q95 194 90 186 L88 172 Z`} />
          <path d={`M${chubby ? 136 : 130} 170 L${chubby ? 140 : 134} 190 Q${chubby ? 144 : 138} 196 ${chubby ? 134 : 128} 196 L${chubby ? 114 : 110} 196 Q105 194 110 186 L112 172 Z`} />
        </g>

        {/* braço esquerdo (acenando quando feliz) */}
        {waving ? (
          <Arm d={`M${leftX + 4} 126 Q34 120 30 98`} fill={armFill} line={c.line} rotate={[0, -10, 4, -10, 0]} />
        ) : (
          <Arm d={`M${leftX + 4} 128 Q${leftX - 12} 138 ${leftX - 10} 156`} fill={armFill} line={c.line} />
        )}

        {/* folhinhas */}
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '100px 62px' }}
          animate={{ rotate: mood === 'doente' ? 38 : petted ? [0, -12, 10, 0] : [0, -4, 0] }}
          transition={mood === 'doente' ? { type: 'spring', stiffness: 60 } : { duration: petted ? 0.8 : 3, repeat: petted ? 0 : Infinity, ease: 'easeInOut' }}
        >
          <path d="M100 64 C97 56 99 50 101 45" stroke={c.leafLine} strokeWidth={6.5} strokeLinecap="round" fill="none" />
          <path d="M100 64 C97 56 99 50 101 45" stroke={c.leafB} strokeWidth={3.4} strokeLinecap="round" fill="none" />
          <g stroke={c.leafLine} strokeWidth={2.2} strokeLinejoin="round" fill={`url(#l${uid})`}>
            <path d="M100 47 C93 31 76 28 69 33 C70 46 85 54 100 47 Z" />
            <path d="M102 46 C106 28 124 22 133 27 C131 43 117 53 102 46 Z" />
          </g>
          <path d="M97 46 C88 41 80 37 74 35" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M106 44 C113 38 122 32 128 29" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} strokeLinecap="round" fill="none" />
        </motion.g>

        {/* corpo */}
        <motion.path
          initial={false}
          animate={{ d: chubby ? BODY.chubby : BODY.normal }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          fill={`url(#b${uid})`}
          stroke={c.line}
          strokeWidth={2.8}
          strokeLinejoin="round"
        />
        {/* brilho */}
        <ellipse cx={80} cy={78} rx={11} ry={6.5} fill="#fff" opacity={0.45} transform="rotate(-28 80 78)" />
        <ellipse cx={66} cy={92} rx={3} ry={2.2} fill="#fff" opacity={0.4} transform="rotate(-28 66 92)" />
        {chubby && <ellipse cx={100} cy={150} rx={42} ry={22} fill={c.belly} opacity={0.55} />}

        {/* braço direito */}
        {mood === 'gordinho' || mood === 'boost' ? (
          <Arm d={`M${rightX - 4} 126 Q${rightX + 14} 122 ${rightX + 20} 108`} fill={armFill} line={c.line} />
        ) : (
          <Arm d={`M${rightX - 4} 128 Q${rightX + 12} 138 ${rightX + 8} 158`} fill={armFill} line={c.line} />
        )}

        {/* bochechas */}
        <motion.ellipse cx={chubby ? 62 : 68} cy={114} initial={false} animate={{ rx: chubby ? 11 : petted ? 10 : 8.5, ry: chubby ? 7 : 5.2 }} fill="#FF9F8E" opacity={mood === 'doente' ? 0.35 : 0.8} />
        <motion.ellipse cx={chubby ? 138 : 132} cy={114} initial={false} animate={{ rx: chubby ? 11 : petted ? 10 : 8.5, ry: chubby ? 7 : 5.2 }} fill="#FF9F8E" opacity={mood === 'doente' ? 0.35 : 0.8} />

        {/* olhos */}
        {closedEyes ? (
          <g stroke={EYE} strokeWidth={4} strokeLinecap="round" fill="none">
            <path d="M71 102 Q79 93 87 102" />
            <path d="M113 102 Q121 93 129 102" />
          </g>
        ) : mood === 'doente' ? (
          <g>
            <ellipse cx={79} cy={102} rx={6} ry={6.8} fill={EYE} />
            <ellipse cx={121} cy={102} rx={6} ry={6.8} fill={EYE} />
            <circle cx={77} cy={100} r={1.9} fill="#fff" />
            <circle cx={119} cy={100} r={1.9} fill="#fff" />
            <g stroke={EYE} strokeWidth={3} strokeLinecap="round">
              <path d="M69 92 L86 88" />
              <path d="M131 92 L114 88" />
            </g>
          </g>
        ) : mood === 'boost' ? (
          <g>
            <ellipse cx={79} cy={101} rx={7} ry={8} fill={EYE} />
            <ellipse cx={121} cy={101} rx={7} ry={8} fill={EYE} />
            <circle cx={81} cy={103} r={2} fill="#fff" />
            <circle cx={123} cy={103} r={2} fill="#fff" />
            <path d="M70 91 L88 97 L88 88 L70 88 Z" fill="#7EDCC2" />
            <path d="M130 91 L112 97 L112 88 L130 88 Z" fill="#7EDCC2" />
            <g stroke={EYE} strokeWidth={3.5} strokeLinecap="round">
              <path d="M69 90 L89 97" />
              <path d="M131 90 L111 97" />
            </g>
          </g>
        ) : (
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
          >
            <ellipse cx={79} cy={101} rx={chubby ? 6.5 : 7.2} ry={chubby ? 7.8 : 8.6} fill={EYE} />
            <ellipse cx={121} cy={101} rx={chubby ? 6.5 : 7.2} ry={chubby ? 7.8 : 8.6} fill={EYE} />
            <circle cx={76.5} cy={97.5} r={2.6} fill="#fff" />
            <circle cx={118.5} cy={97.5} r={2.6} fill="#fff" />
            <circle cx={82.5} cy={105} r={1.3} fill="#4AA39C" />
            <circle cx={124.5} cy={105} r={1.3} fill="#4AA39C" />
          </motion.g>
        )}

        {/* boca */}
        {eating ? (
          <g>
            <path d="M88 112 Q100 110 112 112 Q111 130 100 130 Q89 130 88 112 Z" fill="#2B6A6B" stroke="#1F4E55" strokeWidth={2} strokeLinejoin="round" />
            <ellipse cx={100} cy={125} rx={7} ry={3.8} fill="#F28F82" />
          </g>
        ) : mood === 'gordinho' ? (
          <g>
            <ellipse cx={100} cy={122} rx={5} ry={4.5} fill={EYE} />
            <circle cx={113} cy={130} r={1.5} fill="#8B5E3C" />
            <circle cx={88} cy={131} r={1.2} fill="#8B5E3C" />
          </g>
        ) : mood === 'doente' ? (
          <path d="M90 126 Q100 118 110 126" stroke={EYE} strokeWidth={3.4} strokeLinecap="round" fill="none" />
        ) : mood === 'boost' ? (
          <path d="M90 123 Q95 119 100 123 Q105 127 110 123" stroke={EYE} strokeWidth={3.4} strokeLinecap="round" fill="none" />
        ) : (
          <g>
            <path d="M87 113 Q100 111 113 113 Q112 129 100 129 Q88 129 87 113 Z" fill="#2B6A6B" stroke="#1F4E55" strokeWidth={2.2} strokeLinejoin="round" />
            <path d="M92 124 Q100 119 108 124 Q105 128.5 100 128.5 Q95 128.5 92 124 Z" fill="#F28F82" />
          </g>
        )}

        {/* acessórios por humor */}
        {mood === 'gordinho' && (
          <g transform={`translate(${rightX + 22} 98) rotate(12)`}>
            <path d="M0 -10 C-12 -12 -16 2 -10 12 C-6 18 -2 22 0 24 C2 22 6 18 10 12 C16 2 12 -12 0 -10 Z" fill="#EF476F" />
            <circle cx={-4} cy={2} r={1.3} fill="#FFE5A0" />
            <circle cx={4} cy={6} r={1.3} fill="#FFE5A0" />
            <circle cx={0} cy={13} r={1.3} fill="#FFE5A0" />
            <path d="M-8 -11 L0 -6 L8 -11 L4 -16 L0 -12 L-4 -16 Z" fill="#52B788" />
          </g>
        )}
        {mood === 'boost' && (
          <motion.g style={{ transformBox: 'fill-box', transformOrigin: 'center' }} animate={{ rotate: [-6, 6, -6] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
            <Star cx={rightX + 22} cy={96} r={19} />
          </motion.g>
        )}
        {mood === 'doente' && (
          <g>
            <g transform="rotate(-18 76 62)">
              <rect x={54} y={52} width={46} height={24} rx={12} fill="#A0D2EB" stroke="#6FA8C4" strokeWidth={2} />
              <rect x={60} y={56} width={14} height={5} rx={2.5} fill="#fff" opacity={0.6} />
              <rect x={96} y={58} width={10} height={12} rx={3} fill="#E5989B" />
            </g>
            <motion.path
              d="M146 92 C146 92 140 100 140 104 A6 6 0 0 0 152 104 C152 100 146 92 146 92 Z"
              fill="#A0D2EB"
              animate={{ y: [0, 10, 0], opacity: [1, 0.4, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
          </g>
        )}
      </motion.g>

      {(mood === 'feliz' || closedEyes) && (
        <g>
          <Sparkle x={42} y={70} s={1.1} />
          <Sparkle x={62} y={46} s={0.65} delay={0.6} />
          <Sparkle x={26} y={110} s={0.7} delay={1.1} />
          <Sparkle x={176} y={96} s={0.75} delay={0.3} />
        </g>
      )}
    </svg>
  )
}
