import type { ReactElement } from 'react'
import type { ArtKind } from '@/types'

const SH = 'rgba(24,35,55,0.14)'
const HI = 'rgba(255,255,255,0.35)'
const LINE = 'rgba(24,35,55,0.28)'

type Draw = (c: string) => ReactElement

const ART: Record<ArtKind, Draw> = {
  headphones: (c) => (
    <g>
      <ellipse cx="100" cy="176" rx="52" ry="7" fill={SH} />
      <path d="M44 112 C40 52 76 28 100 28 C124 28 160 52 156 112" fill="none" stroke={c} strokeWidth="11" strokeLinecap="round" />
      <path d="M52 100 C54 62 78 42 100 42" fill="none" stroke={HI} strokeWidth="3" strokeLinecap="round" />
      <rect x="30" y="102" width="34" height="62" rx="16" fill={c} />
      <rect x="136" y="102" width="34" height="62" rx="16" fill={c} />
      <rect x="36" y="110" width="12" height="46" rx="6" fill={HI} />
      <rect x="142" y="110" width="12" height="46" rx="6" fill={HI} />
    </g>
  ),
  earbuds: (c) => (
    <g>
      <ellipse cx="100" cy="176" rx="56" ry="7" fill={SH} />
      <rect x="40" y="108" width="120" height="62" rx="28" fill={c} />
      <path d="M40 134 H160" stroke={LINE} strokeWidth="2" />
      <circle cx="100" cy="134" r="4" fill={HI} />
      <g transform="rotate(-14 74 70)">
        <circle cx="74" cy="52" r="20" fill={c} stroke="#E9EEF4" strokeWidth="3" />
        <rect x="68" y="66" width="12" height="38" rx="6" fill={c} stroke="#E9EEF4" strokeWidth="3" />
        <circle cx="68" cy="46" r="5" fill={HI} />
      </g>
      <g transform="rotate(14 126 70)">
        <circle cx="126" cy="52" r="20" fill={c} stroke="#E9EEF4" strokeWidth="3" />
        <rect x="120" y="66" width="12" height="38" rx="6" fill={c} stroke="#E9EEF4" strokeWidth="3" />
        <circle cx="120" cy="46" r="5" fill={HI} />
      </g>
    </g>
  ),
  speaker: (c) => (
    <g>
      <ellipse cx="100" cy="172" rx="62" ry="7" fill={SH} />
      <rect x="34" y="62" width="132" height="106" rx="30" fill={c} />
      <rect x="44" y="72" width="112" height="86" rx="22" fill="none" stroke={HI} strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={64 + i * 18} cy="115" r="3.5" fill={HI} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={`b${i}`} cx={64 + i * 18} cy="133" r="3.5" fill={HI} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={`t${i}`} cx={64 + i * 18} cy="97" r="3.5" fill={HI} />
      ))}
      <path d="M72 62 C72 40 128 40 128 62" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" />
    </g>
  ),
  watch: (c) => (
    <g>
      <ellipse cx="100" cy="180" rx="40" ry="6" fill={SH} />
      <rect x="76" y="14" width="48" height="40" rx="12" fill={c} opacity="0.85" />
      <rect x="76" y="146" width="48" height="40" rx="12" fill={c} opacity="0.85" />
      <rect x="54" y="48" width="92" height="104" rx="28" fill={c} />
      <rect x="62" y="56" width="76" height="88" rx="22" fill="#0F1728" />
      <circle cx="100" cy="100" r="26" fill="none" stroke={HI} strokeWidth="2" />
      <path d="M100 100 V80 M100 100 L114 108" stroke="#E9EEF4" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="146" y="82" width="7" height="22" rx="3.5" fill={c} />
    </g>
  ),
  band: (c) => (
    <g>
      <ellipse cx="100" cy="182" rx="38" ry="6" fill={SH} />
      <rect x="82" y="8" width="36" height="52" rx="14" fill={c} opacity="0.85" />
      <rect x="82" y="140" width="36" height="52" rx="14" fill={c} opacity="0.85" />
      <rect x="66" y="48" width="68" height="104" rx="24" fill="#0F1728" stroke={c} strokeWidth="8" />
      <rect x="80" y="64" width="40" height="8" rx="4" fill={HI} />
      <path d="M78 112 H92 L98 98 L106 126 L112 112 H122" fill="none" stroke="#E9EEF4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  keyboard: (c) => (
    <g>
      <ellipse cx="100" cy="162" rx="76" ry="7" fill={SH} />
      <rect x="18" y="64" width="164" height="88" rx="16" fill={c} />
      {[0, 1, 2, 3].map((r) =>
        Array.from({ length: r === 3 ? 1 : 9 }).map((_, i) => (
          <rect
            key={`${r}-${i}`}
            x={r === 3 ? 50 : 28 + i * 16 + (r % 2) * 5}
            y={74 + r * 18}
            width={r === 3 ? 100 : 13}
            height="13"
            rx="3.5"
            fill={HI}
          />
        )),
      )}
    </g>
  ),
  mouse: (c) => (
    <g>
      <ellipse cx="100" cy="176" rx="46" ry="7" fill={SH} />
      <path d="M100 22 C140 22 158 58 158 110 C158 150 134 176 100 176 C66 176 42 150 42 110 C42 58 60 22 100 22 Z" fill={c} />
      <path d="M100 22 V92" stroke={LINE} strokeWidth="2.5" />
      <path d="M42 96 C70 100 130 100 158 96" fill="none" stroke={LINE} strokeWidth="2.5" />
      <rect x="92" y="54" width="16" height="26" rx="8" fill={HI} />
    </g>
  ),
  powerbank: (c) => (
    <g>
      <ellipse cx="100" cy="182" rx="48" ry="6" fill={SH} />
      <rect x="54" y="18" width="92" height="162" rx="22" fill={c} />
      <rect x="64" y="30" width="72" height="34" rx="9" fill="#0F1728" />
      <text x="100" y="53" textAnchor="middle" fontSize="19" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fill="#E9EEF4">
        86%
      </text>
      <rect x="72" y="112" width="56" height="8" rx="4" fill={HI} />
      <rect x="72" y="130" width="56" height="8" rx="4" fill={HI} />
      <rect x="72" y="148" width="34" height="8" rx="4" fill={HI} />
    </g>
  ),
  backpack: (c) => (
    <g>
      <ellipse cx="100" cy="184" rx="54" ry="6" fill={SH} />
      <path d="M78 30 C78 14 122 14 122 30" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
      <path d="M46 62 C46 40 70 28 100 28 C130 28 154 40 154 62 V158 C154 172 144 182 130 182 H70 C56 182 46 172 46 158 Z" fill={c} />
      <rect x="64" y="112" width="72" height="50" rx="14" fill={HI} />
      <path d="M72 112 C72 100 128 100 128 112" fill="none" stroke={LINE} strokeWidth="2.5" />
      <rect x="92" y="130" width="16" height="6" rx="3" fill={LINE} />
      <path d="M56 70 C70 84 130 84 144 70" fill="none" stroke={LINE} strokeWidth="2.5" />
      <rect x="30" y="90" width="14" height="52" rx="7" fill={c} opacity="0.85" />
      <rect x="156" y="90" width="14" height="52" rx="7" fill={c} opacity="0.85" />
    </g>
  ),
  sneakers: (c) => (
    <g>
      <ellipse cx="100" cy="170" rx="74" ry="7" fill={SH} />
      <path d="M22 118 C22 96 40 90 56 86 L72 60 C78 52 88 54 92 62 C100 78 120 90 150 98 C172 104 180 116 180 134 V150 H22 Z" fill={c} />
      <path d="M22 142 H180 V158 C180 164 174 168 168 168 H34 C27 168 22 164 22 158 Z" fill="#F4F7FB" />
      <path d="M88 66 L96 80 M100 74 L108 88 M112 82 L120 94" stroke={HI} strokeWidth="4" strokeLinecap="round" />
      <path d="M34 128 C60 118 100 120 120 134" fill="none" stroke={HI} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  bottle: (c) => (
    <g>
      <ellipse cx="100" cy="184" rx="38" ry="6" fill={SH} />
      <rect x="84" y="10" width="32" height="22" rx="8" fill={LINE} />
      <path d="M80 32 H120 L128 58 V172 C128 180 122 186 114 186 H86 C78 186 72 180 72 172 V58 Z" fill={c} />
      <rect x="82" y="68" width="10" height="96" rx="5" fill={HI} />
      <rect x="72" y="104" width="56" height="22" fill="#E9EEF4" opacity="0.8" />
    </g>
  ),
  lamp: (c) => (
    <g>
      <ellipse cx="100" cy="182" rx="44" ry="6" fill={SH} />
      <rect x="58" y="170" width="84" height="12" rx="6" fill={c} />
      <path d="M100 170 L84 106 L128 62" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="84" cy="106" r="7" fill={c} />
      <g transform="rotate(-38 132 58)">
        <rect x="104" y="38" width="62" height="26" rx="13" fill={c} />
        <rect x="112" y="64" width="46" height="6" rx="3" fill="#F4C26A" opacity="0.85" />
      </g>
      <path d="M118 84 L128 108 M138 74 L156 94" stroke="#F4C26A" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  ),
  kettle: (c) => (
    <g>
      <ellipse cx="100" cy="182" rx="56" ry="6" fill={SH} />
      <path d="M52 70 H136 L146 164 C147 174 140 180 132 180 H56 C48 180 41 174 42 164 Z" fill={c} />
      <path d="M52 70 C52 48 84 38 94 38 C104 38 136 48 136 70" fill={c} />
      <rect x="86" y="24" width="16" height="16" rx="6" fill={LINE} />
      <path d="M140 78 C176 76 176 140 144 146" fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" />
      <path d="M42 100 L18 112 V128" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="58" y="86" width="12" height="76" rx="6" fill={HI} />
    </g>
  ),
  mat: (c) => (
    <g>
      <ellipse cx="100" cy="176" rx="62" ry="7" fill={SH} />
      <rect x="44" y="30" width="112" height="136" rx="14" fill={c} opacity="0.55" />
      <rect x="52" y="24" width="96" height="128" rx="14" fill={c} />
      <path d="M52 56 H148 M52 92 H148" stroke={HI} strokeWidth="2.5" strokeDasharray="4 6" />
      <ellipse cx="100" cy="158" rx="54" ry="22" fill={c} />
      <ellipse cx="100" cy="158" rx="40" ry="14" fill="none" stroke={HI} strokeWidth="3" />
      <ellipse cx="100" cy="158" rx="20" ry="6" fill={HI} />
    </g>
  ),
}

interface Props {
  kind: ArtKind
  tone: string
  className?: string
  label?: string
}

/** Illustrated product image. Pure SVG, no network requests. */
export function ProductArt({ kind, tone, className = '', label }: Props) {
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={label ?? `${kind} illustration`}
      className={`block h-full w-full ${className}`}
    >
      {ART[kind](tone)}
    </svg>
  )
}
