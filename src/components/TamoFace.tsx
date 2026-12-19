/** Rostinho do Tamo para ícones pequenos (nav, cabeçalho). */
export function TamoFace({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <g stroke="#5A9A4A" strokeWidth={1.6} strokeLinejoin="round" fill="#9BD16F">
        <path d="M32 15 C29 8 23 7 20 9 C21 14 26 17 32 15 Z" />
        <path d="M33 15 C34 8 40 5 44 7 C43 13 38 17 33 15 Z" />
      </g>
      <path d="M32 18 C46 18 53 29 53 41 C53 52 44 58 32 58 C20 58 11 52 11 41 C11 29 18 18 32 18 Z" fill="#4CCDB8" stroke="#2A8C8C" strokeWidth={2.2} />
      <ellipse cx={25} cy={36} rx={3} ry={3.6} fill="#1F4E55" />
      <ellipse cx={39} cy={36} rx={3} ry={3.6} fill="#1F4E55" />
      <circle cx={24} cy={34.6} r={1.1} fill="#fff" />
      <circle cx={38} cy={34.6} r={1.1} fill="#fff" />
      <ellipse cx={19} cy={42} rx={3.4} ry={2.2} fill="#FF9F8E" opacity={0.8} />
      <ellipse cx={45} cy={42} rx={3.4} ry={2.2} fill="#FF9F8E" opacity={0.8} />
      <path d="M27 42 Q32 41.5 37 42 Q36.5 48.5 32 48.5 Q27.5 48.5 27 42 Z" fill="#2B6A6B" />
      <path d="M29.5 46.5 Q32 44.5 34.5 46.5 Q33 48 32 48 Q31 48 29.5 46.5 Z" fill="#F28F82" />
    </svg>
  )
}
