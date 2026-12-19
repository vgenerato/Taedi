/** Rostinho do Tamo para ícones pequenos (nav, onboarding, favicon). */
export function TamoFace({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <path d="M32 14 C33 10 34 7 36 5 C41 2 48 3 50 5 C46 11 40 13 34 12" fill="#52B788" />
      <path d="M32 16 C48 16 56 28 56 40 C56 52 46 58 32 58 C18 58 8 52 8 40 C8 28 16 16 32 16 Z" fill="#2EC4B6" stroke="#fff" strokeWidth={2} />
      <ellipse cx={24} cy={36} rx={3} ry={3.6} fill="#1B4332" />
      <ellipse cx={40} cy={36} rx={3} ry={3.6} fill="#1B4332" />
      <circle cx={23} cy={34.6} r={1} fill="#fff" />
      <circle cx={39} cy={34.6} r={1} fill="#fff" />
      <ellipse cx={18} cy={42} rx={3.4} ry={2.2} fill="#FF8FA3" opacity={0.6} />
      <ellipse cx={46} cy={42} rx={3.4} ry={2.2} fill="#FF8FA3" opacity={0.6} />
      <path d="M27 43 Q32 48 37 43" stroke="#1B4332" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </svg>
  )
}
