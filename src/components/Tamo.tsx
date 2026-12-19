import { motion, type TargetAndTransition } from 'framer-motion'
import type { TamoMood } from '../lib/types.ts'

export type TamoReaction = 'idle' | 'eat' | 'pet'

interface Props {
  mood: TamoMood
  reaction?: TamoReaction
  size?: number
  className?: string
}

const INK = '#1B4332'

const BODY = {
  normal:
    'M100 62 C145 62 165 100 165 140 C165 178 138 196 100 196 C62 196 35 178 35 140 C35 100 55 62 100 62 Z',
  chubby:
    'M100 66 C152 66 182 104 182 146 C182 182 148 199 100 199 C52 199 18 182 18 146 C18 104 48 66 100 66 Z',
}

const PALETTE: Record<TamoMood, { body: string; belly: string; feet: string; leaf: string }> = {
  feliz: { body: '#2EC4B6', belly: '#9BE7DF', feet: '#1FA396', leaf: '#52B788' },
  gordinho: { body: '#35C9BB', belly: '#A6EBE3', feet: '#1FA396', leaf: '#52B788' },
  doente: { body: '#8FC1BA', belly: '#C7E3DF', feet: '#6FA59E', leaf: '#B5A67A' },
  boost: { body: '#2EC4B6', belly: '#9BE7DF', feet: '#1FA396', leaf: '#52B788' },
}

function Sparkle({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <motion.path
      d={`M${x} ${y - 9 * s} Q${x + 1.5 * s} ${y - 1.5 * s} ${x + 9 * s} ${y} Q${x + 1.5 * s} ${y + 1.5 * s} ${x} ${y + 9 * s} Q${x - 1.5 * s} ${y + 1.5 * s} ${x - 9 * s} ${y} Q${x - 1.5 * s} ${y - 1.5 * s} ${x} ${y - 9 * s} Z`}
      fill="#FFD166"
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      animate={{ scale: [0.6, 1.1, 0.6], opacity: [0.5, 1, 0.5] }}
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

export function Tamo({ mood, reaction = 'idle', size = 220, className }: Props) {
  const c = PALETTE[mood]
  const chubby = mood === 'gordinho'
  const eating = reaction === 'eat'
  const petted = reaction === 'pet'
  const closedEyes = eating || petted

  const bodyAnim: TargetAndTransition = eating
    ? { y: [0, -28, 0, -10, 0], scaleY: [1, 1.06, 0.92, 1.02, 1], transition: { duration: 0.8 } }
    : petted
      ? { rotate: [0, -6, 6, -4, 4, 0], transition: { duration: 0.9 } }
      : mood === 'doente'
        ? { y: [0, 2, 0], scaleY: [1, 0.985, 1], transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } }
        : { y: [0, -3, 0], scaleY: [1, 1.025, 1], transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' } }

  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={size * 1.1}
      className={className}
      role="img"
      aria-label={`Tamo está ${mood}`}
    >
      {/* sombra no chão */}
      <motion.ellipse
        cx={100}
        cy={206}
        rx={chubby ? 70 : 54}
        ry={7}
        fill={INK}
        opacity={0.1}
        animate={eating ? { rx: [54, 40, 54] } : undefined}
        transition={{ duration: 0.8 }}
      />

      <motion.g
        key={`${reaction}-${mood}`}
        style={{ transformBox: 'view-box', transformOrigin: '100px 200px' }}
        animate={bodyAnim}
      >
        {/* pezinhos */}
        <ellipse cx={chubby ? 74 : 80} cy={197} rx={13} ry={7} fill={c.feet} />
        <ellipse cx={chubby ? 126 : 120} cy={197} rx={13} ry={7} fill={c.feet} />

        {/* folhinha */}
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '100px 64px' }}
          animate={{ rotate: mood === 'doente' ? 68 : petted ? [0, -14, 10, 0] : [0, -5, 0] }}
          transition={
            mood === 'doente'
              ? { type: 'spring', stiffness: 60 }
              : { duration: petted ? 0.8 : 3, repeat: petted ? 0 : Infinity, ease: 'easeInOut' }
          }
        >
          <path d="M100 66 C100 58 101 52 103 46" stroke={c.feet} strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d="M103 47 C110 30 132 26 140 32 C134 47 116 54 103 47 Z" fill={c.leaf} />
          <path d="M106 45 C116 40 126 36 134 33" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} fill="none" strokeLinecap="round" />
        </motion.g>

        {/* corpo e barriga */}
        <motion.path
          initial={false}
          animate={{ d: chubby ? BODY.chubby : BODY.normal, fill: c.body }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        />
        <path
          d={chubby ? 'M58 100 C70 82 88 76 100 76' : 'M62 96 C72 80 88 72 100 72'}
          stroke="#fff"
          strokeOpacity={0.35}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        />
        <motion.ellipse
          initial={false}
          cx={100}
          animate={{ cy: chubby ? 160 : 160, rx: chubby ? 54 : 36, ry: chubby ? 34 : 26, fill: c.belly }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        />

        {/* bracinhos */}
        <ellipse cx={chubby ? 22 : 38} cy={148} rx={9} ry={14} fill={c.body} transform={`rotate(20 ${chubby ? 22 : 38} 148)`} />
        {mood === 'gordinho' || mood === 'boost' ? (
          <ellipse cx={chubby ? 176 : 164} cy={138} rx={9} ry={14} fill={c.body} transform={`rotate(-40 ${chubby ? 176 : 164} 138)`} />
        ) : (
          <ellipse cx={162} cy={148} rx={9} ry={14} fill={c.body} transform="rotate(-20 162 148)" />
        )}

        {/* bochechas */}
        <motion.ellipse
          cx={chubby ? 58 : 68}
          cy={chubby ? 140 : 138}
          initial={false}
          animate={{ rx: chubby ? 15 : petted ? 11 : 9, ry: chubby ? 10 : 6 }}
          fill="#FF8FA3"
          opacity={mood === 'doente' ? 0.25 : 0.55}
        />
        <motion.ellipse
          cx={chubby ? 142 : 132}
          cy={chubby ? 140 : 138}
          initial={false}
          animate={{ rx: chubby ? 15 : petted ? 11 : 9, ry: chubby ? 10 : 6 }}
          fill="#FF8FA3"
          opacity={mood === 'doente' ? 0.25 : 0.55}
        />

        {/* olhos */}
        {closedEyes ? (
          <g stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
            <path d="M72 120 Q80 110 88 120" />
            <path d="M112 120 Q120 110 128 120" />
          </g>
        ) : mood === 'doente' ? (
          <g>
            <ellipse cx={80} cy={122} rx={6} ry={6.5} fill={INK} />
            <ellipse cx={120} cy={122} rx={6} ry={6.5} fill={INK} />
            <circle cx={78} cy={120} r={1.8} fill="#fff" />
            <circle cx={118} cy={120} r={1.8} fill="#fff" />
            <g stroke={INK} strokeWidth={3} strokeLinecap="round">
              <path d="M70 110 L86 106" />
              <path d="M130 110 L114 106" />
            </g>
          </g>
        ) : mood === 'boost' ? (
          <g>
            <ellipse cx={80} cy={120} rx={7.5} ry={8} fill={INK} />
            <ellipse cx={120} cy={120} rx={7.5} ry={8} fill={INK} />
            <circle cx={82} cy={122} r={2} fill="#fff" />
            <circle cx={122} cy={122} r={2} fill="#fff" />
            {/* pálpebras meio fechadas: olhar desconfiado */}
            <rect x={70} y={108} width={20} height={11} fill={c.body} />
            <rect x={110} y={108} width={20} height={11} fill={c.body} />
            <g stroke={INK} strokeWidth={3.5} strokeLinecap="round">
              <path d="M69 106 L89 112" />
              <path d="M131 106 L111 112" />
            </g>
          </g>
        ) : (
          <motion.g
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
          >
            <ellipse cx={80} cy={118} rx={chubby ? 6.5 : 7.5} ry={chubby ? 7.5 : 9} fill={INK} />
            <ellipse cx={120} cy={118} rx={chubby ? 6.5 : 7.5} ry={chubby ? 7.5 : 9} fill={INK} />
            <circle cx={77.5} cy={114.5} r={2.6} fill="#fff" />
            <circle cx={117.5} cy={114.5} r={2.6} fill="#fff" />
          </motion.g>
        )}

        {/* boca */}
        {eating ? (
          <g>
            <path d="M88 136 Q100 136 112 136 Q110 154 100 154 Q90 154 88 136 Z" fill={INK} />
            <ellipse cx={100} cy={149} rx={6} ry={3.5} fill="#FF8FA3" />
          </g>
        ) : mood === 'gordinho' ? (
          <g>
            <ellipse cx={100} cy={142} rx={5} ry={4.5} fill={INK} />
            <circle cx={112} cy={150} r={1.6} fill="#8B5E3C" />
            <circle cx={90} cy={152} r={1.3} fill="#8B5E3C" />
          </g>
        ) : mood === 'doente' ? (
          <path d="M90 146 Q100 138 110 146" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        ) : mood === 'boost' ? (
          <path d="M89 143 Q94.5 139 100 143 Q105.5 147 111 143" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        ) : (
          <path d="M89 136 Q100 150 111 136" stroke={INK} strokeWidth={3.8} strokeLinecap="round" fill="none" />
        )}

        {/* acessórios por humor */}
        {mood === 'gordinho' && (
          <g transform="translate(176 112) rotate(12)">
            <path d="M0 -10 C-12 -12 -16 2 -10 12 C-6 18 -2 22 0 24 C2 22 6 18 10 12 C16 2 12 -12 0 -10 Z" fill="#EF476F" />
            <circle cx={-4} cy={2} r={1.3} fill="#FFE5A0" />
            <circle cx={4} cy={6} r={1.3} fill="#FFE5A0" />
            <circle cx={0} cy={13} r={1.3} fill="#FFE5A0" />
            <path d="M-8 -11 L0 -6 L8 -11 L4 -16 L0 -12 L-4 -16 Z" fill="#52B788" />
          </g>
        )}
        {mood === 'boost' && (
          <g>
            <motion.g
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Star cx={176} cy={110} r={20} />
            </motion.g>
            <path d="M142 92 l8 -2 m-3 -5 l-2 8" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
          </g>
        )}
        {mood === 'doente' && (
          <g>
            {/* bolsa de gelo */}
            <g transform="rotate(-18 76 70)">
              <rect x={54} y={60} width={46} height={24} rx={12} fill="#A0D2EB" />
              <rect x={60} y={64} width={14} height={5} rx={2.5} fill="#fff" opacity={0.6} />
              <rect x={96} y={66} width={10} height={12} rx={3} fill="#E5989B" />
            </g>
            <motion.path
              d="M146 100 C146 100 140 108 140 112 A6 6 0 0 0 152 112 C152 108 146 100 146 100 Z"
              fill="#A0D2EB"
              animate={{ y: [0, 10, 0], opacity: [1, 0.4, 1] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
          </g>
        )}
      </motion.g>

      {(mood === 'feliz' || closedEyes) && (
        <g>
          <Sparkle x={34} y={72} s={1} />
          <Sparkle x={170} y={58} s={0.8} delay={0.6} />
          <Sparkle x={178} y={128} s={0.6} delay={1.1} />
          <Sparkle x={22} y={130} s={0.55} delay={0.3} />
        </g>
      )}
    </svg>
  )
}
