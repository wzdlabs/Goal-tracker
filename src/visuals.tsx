import { useId } from 'react'
import {
  BriefcaseBusiness,
  Wallet,
  Rocket,
  HeartPulse,
  Sprout,
  GraduationCap,
  House,
  Globe,
  Users,
  Star,
  ShieldCheck,
  Plane,
  Laptop,
  Car,
  PiggyBank,
  ShoppingBag,
  Gift,
  Sun,
} from 'lucide-react'
import { colors, type Goal } from './model'
export const symbols = [
  BriefcaseBusiness,
  Wallet,
  Rocket,
  HeartPulse,
  Sprout,
  GraduationCap,
  House,
  Globe,
  Users,
  Star,
]
export const symbolNames = [
  'Briefcase',
  'Wallet',
  'Rocket',
  'Heart',
  'Plant',
  'Graduation',
  'Home',
  'Globe',
  'People',
  'Star',
]
export const accountSymbols = [ShieldCheck, Plane, Laptop, Car, PiggyBank, ShoppingBag, Gift, Sun]
export const accountNames = [
  'Shield',
  'Plane',
  'Laptop',
  'Car',
  'Piggy bank',
  'Shopping bag',
  'Gift',
  'Sun',
]
export function Logo() {
  return (
    <svg width="37" height="37" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="14.4" stroke="currentColor" strokeWidth="3.3" />
      <ellipse
        cx="20"
        cy="20"
        rx="21"
        ry="6.2"
        stroke="currentColor"
        strokeWidth="2.5"
        transform="rotate(-40 20 20)"
      />
      <circle cx="34" cy="8" r="3.9" fill="currentColor" stroke="#0c0e11" strokeWidth="1.5" />
    </svg>
  )
}

export function Ring({ value }: { value: number }) {
  const angle = (value * Math.PI) / 50
  return (
    <div
      className="ring"
      role="progressbar"
      aria-label="Overall completion"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg viewBox="0 0 176 176">
        <defs>
          <linearGradient id="ringfill" x1="0%" x2="90%" y1="0%" y2="90%">
            <stop stopColor="#94ffe0" />
            <stop offset="1" stopColor="#39d9ac" />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth="13">
          <circle cx="88" cy="88" r="77" stroke="#2b3037" />
          {value > 0 && (
            <circle
              className="ringstroke"
              cx="88"
              cy="88"
              r="77"
              stroke="url(#ringfill)"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 77}
              strokeDashoffset={(1 - value / 100) * 2 * Math.PI * 77}
              transform="rotate(-90 88 88)"
            />
          )}
        </g>
        {value > 0 && (
          <circle
            cx={88 + 77 * Math.sin(angle)}
            cy={88 - 77 * Math.cos(angle)}
            r="4"
            fill="#edfff9"
            className="endpoint"
          />
        )}
      </svg>
      <div>
        <strong>{value}%</strong>
        <span>Complete</span>
      </div>
    </div>
  )
}

const liquids = ['#00c295', '#8a58ee', '#2479eb', '#f65067', '#f99b26', '#efaa42']
const lights = ['#99ffe5', '#e0c8ff', '#9cdcff', '#ffb9ae', '#ffe399', '#ffefaa']
export function Jar({
  tone,
  value,
  icon,
  wins,
}: {
  tone: number
  value: number
  icon?: number
  wins?: number
}) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  const ref = (name: string) => 'url(#' + uid + name + ')'
  const tint = colors[tone] || '#ffcb61',
    bright = lights[tone],
    deep = liquids[tone]
  const Icon = symbols[icon ?? 0]
  const shape =
    'M23 17 H89 V24 C89 31 100 30 100 44 V109 Q100 122 89 125 Q56 132 23 125 Q12 122 12 109 V44 C12 30 23 31 23 24 Z'
  const wave = tone % 2 === 0 ? 'M5 0 Q25 -8 54 0 T107 -1' : 'M5 1 Q30 8 55 0 T107 0'
  return (
    <svg viewBox="0 0 112 139" className="jar" aria-hidden="true" style={{ color: tint }}>
      <defs>
        <clipPath id={uid + 'clip'}>
          <path d={shape} />
        </clipPath>
        <linearGradient id={uid + 'glass'}>
          {[
            [0, 0.21],
            [0.04, 0.06],
            [0.13, 0.13],
            [0.26, 0.03],
            [0.51, 0.01],
            [0.75, 0.025],
            [0.89, 0.12],
            [0.96, 0.035],
            [1, 0.24],
          ].map(([x, o]) => (
            <stop key={x} offset={x} stopColor="#d1e2fc" stopOpacity={o} />
          ))}
        </linearGradient>
        <linearGradient id={uid + 'edge'} x2="0" y2="1">
          <stop stopColor="#87919e" />
          <stop offset=".32" stopColor="#676f7d" />
          <stop offset=".76" stopColor={tint} stopOpacity=".7" />
          <stop offset="1" stopColor={bright} />
        </linearGradient>
        <linearGradient id={uid + 'water'} x2="0" y2="1">
          <stop stopColor={tint} />
          <stop offset=".24" stopColor={deep} />
          <stop offset="1" stopColor={deep} stopOpacity=".48" />
        </linearGradient>
        <radialGradient id={uid + 'glow'}>
          <stop stopColor={tint} stopOpacity=".66" />
          <stop offset="1" stopColor={deep} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={uid + 'rim'}>
          <stop stopColor="#919aa5" />
          <stop offset=".1" stopColor="#444854" />
          <stop offset=".19" stopColor="#a4abba" />
          <stop offset=".38" stopColor="#494e58" />
          <stop offset=".75" stopColor="#343946" />
          <stop offset=".91" stopColor="#9098a5" />
          <stop offset="1" stopColor="#444854" />
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="126" rx="55" ry="9" fill={ref('glow')} opacity=".46" />
      <path d={shape} fill="#181d25" />
      <g clipPath={ref('clip')}>
        <ellipse cx="56" cy="102" rx="67" ry="91" fill={ref('glow')} opacity=".3" />
        {wins === undefined ? (
          <g
            className="liquid"
            style={{ transform: 'translateY(' + (value ? 119 - value * 0.93 : 140) + 'px)' }}
          >
            <path d={'M4 2 Q34 -9 61 -1 T108 -3 V120 H4Z'} fill={bright} opacity=".65" />
            <path d={wave + ' V120 H5Z'} fill={ref('water')} />
            <path d={wave} fill="none" stroke={bright} strokeWidth="1.6" />
            <ellipse cx="58" cy="0" rx="48" ry="5" fill={bright} opacity=".25" />
            {Array.from({ length: 27 }, (_, i) => (
              <circle
                key={i}
                cx={18 + (((i + 7 * tone) * 71) % 77)}
                cy={6 + ((i * 37 + tone * 13) % 85)}
                r={[0.7, 1.4, 1, 2, 0.6][i % 5]}
                fill={bright}
                opacity={0.23 + 0.12 * (i % 5)}
              />
            ))}
          </g>
        ) : (
          Array.from({ length: Math.min(wins, 24) }, (_, i) => (
            <g
              transform={
                'translate(' +
                (26 + (i % 4) * 20 + Math.sin(i) * 3) +
                ' ' +
                (112 - Math.floor(i / 4) * 15 + Math.cos(i) * 3) +
                ') rotate(' +
                (((i * 77) % 60) - 30) +
                ')'
              }
              key={i}
            >
              <rect x="-9" y="-6" width="18" height="13" fill={colors[(i + 4) % 5]} rx="2" />
              <path d="M-6 -2h12 M-6 1h8" stroke="#222" strokeWidth="1.5" opacity=".38" />
            </g>
          ))
        )}
        <ellipse cx="56" cy="122" rx="53" ry="21" fill={ref('glow')} opacity=".85" />
        <path d={shape} fill={ref('glass')} />
        <g fill="none" strokeLinecap="round">
          <path
            d="M18 113 Q19 120 27 120 Q56 125 86 120 Q94 119 94 112"
            stroke={bright}
            strokeWidth="2"
            opacity=".54"
          />
          <path d="M19 48 V43 Q19 38 25 35 M19 55 V80" stroke="white" strokeWidth="3.4" opacity=".33" />
          <path d="M93 44 Q93 39 89 36 M94 51 V96" stroke="white" strokeWidth="2" opacity=".2" />
          <path d="M27 27 Q55 33 85 27" stroke="#d8e1fa" opacity=".19" strokeWidth="2" />
        </g>
      </g>
      <path d={shape} fill="none" stroke={ref('edge')} strokeWidth="1.45" />
      <path
        d="M18 12 C18 3 94 3 94 12 V18 C94 26 18 26 18 18Z"
        fill={ref('rim')}
        stroke="#a0a8b4"
        strokeWidth="1.3"
      />
      <ellipse cx="56" cy="12" rx="38" ry="5.7" stroke="#afb7c0" strokeWidth="1.3" fill="#242830" />
      <ellipse cx="56" cy="12.5" rx="33" ry="3.5" stroke="#545963" fill="#11141a" />
      <path
        d="M22 15 Q31 18 47 18 M72 18 L83 17"
        fill="none"
        stroke="white"
        strokeLinecap="round"
        opacity=".64"
        strokeWidth="1.6"
      />
      {wins === undefined && (
        <Icon
          x="40"
          y="57"
          width="32"
          height="32"
          color="white"
          strokeWidth="1.9"
          style={{ filter: 'drop-shadow(0 1px 4px #0004)' }}
        />
      )}
    </svg>
  )
}

export function Radar({ goals }: { goals: Goal[] }) {
  const point = (i: number, r: number) => [
    150 + Math.sin((i * 2 * Math.PI) / 5) * r,
    141 - Math.cos((i * 2 * Math.PI) / 5) * r,
  ]
  const polygon = (rs: number[]) => rs.map((r, i) => point(i, r).join(',')).join(' ')
  return (
    <svg className="radar" viewBox="0 -12 300 292" aria-label="Life balance scores" role="img">
      {[1, 2, 3, 4, 5].map((v) => (
        <polygon key={v} points={polygon(goals.map(() => v * 22))} stroke="#343b45" fill="#9daeff04" />
      ))}
      {goals.map((g, i) => {
        const [x, y] = point(i, 110),
          [cx, cy] = point(i, 136),
          Symbol = symbols[g.icon]
        return (
          <g key={i}>
            <line x1="150" y1="141" x2={x} y2={y} stroke="#343944" />
            <Symbol x={cx - 11} y={cy - 11} color={colors[i]} size={22} />
          </g>
        )
      })}
      <polygon
        points={polygon(goals.map((g) => 11 * g.score))}
        strokeWidth="2.5"
        stroke="#66eec5"
        fill="#46e5ac35"
      />
      {goals.map((g, i) => {
        const [x, y] = point(i, 11 * g.score)
        return <circle key={i} cx={x} cy={y} r="5" fill={colors[i]} stroke="#171b21" strokeWidth="2" />
      })}
    </svg>
  )
}
