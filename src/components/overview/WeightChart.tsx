import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatDecimal, type TrendPoint } from '../../lib/body.ts'
import { keyToTime, shortDate } from '../../lib/dates.ts'
import { decimal, t } from '../../lib/i18n.ts'
import { chartAxis } from '../../lib/progress.ts'

const WIDTH = 320
const HEIGHT = 170
const PAD = { left: 36, right: 10, top: 12, bottom: 24 }

/** Dots are weighings, the line is the trend. Spaced by date, so a pause in weighing shows as a gap in the dots. */
export function WeightChart({ points, from, to }: { points: TrendPoint[]; from: string; to: string }) {
  const [activeDate, setActiveDate] = useState<string | null>(null)
  const { min, max, ticks } = chartAxis(points.flatMap((p) => [p.weight, p.average]))
  const start = keyToTime(from)
  const span = keyToTime(to) - start
  const x = (p: { date: string }) => PAD.left + ((keyToTime(p.date) - start) / span) * (WIDTH - PAD.left - PAD.right)
  const y = (kg: number) => PAD.top + (1 - (kg - min) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom)
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p).toFixed(1)},${y(p.average).toFixed(1)}`).join(' ')
  const active = points.find((p) => p.date === activeDate)
  const first = points[0]
  const last = points.at(-1)

  function pick(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const at = ((event.clientX - box.left) / box.width) * WIDTH
    const nearest = points.reduce((best, p) => (Math.abs(x(p) - at) < Math.abs(x(best) - at) ? p : best))
    setActiveDate(nearest.date)
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const current = points.findIndex((p) => p.date === activeDate)
    const next = current === -1 ? points.length - 1 : current + (event.key === 'ArrowLeft' ? -1 : 1)
    setActiveDate(points[Math.min(points.length - 1, Math.max(0, next))]!.date)
  }

  return (
    <div className="flex flex-col gap-1">
      <p aria-live="polite" className="text-sm text-muted">
        {active ? (
          <>
            {shortDate(keyToTime(active.date))}:{' '}
            <span className="font-semibold text-ink">{formatDecimal(active.weight)} kg</span>
            {t(', trend {kg} kg', { kg: formatDecimal(active.average) })}
          </>
        ) : (
          t('Prickar är vägningar, linjen är trenden')
        )}
      </p>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={
          first && last ? t('Vikttrend från {from} till {to} kg på {n} vägningar', {
                from: formatDecimal(first.average),
                to: formatDecimal(last.average),
                n: points.length,
              }) : undefined
        }
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={pick}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' || event.buttons > 0) pick(event)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setActiveDate(null)
        }}
        className="w-full touch-pan-y rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-plate-yellow"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} className="stroke-line" strokeWidth={1} />
            <text x={PAD.left - 6} y={y(tick)} textAnchor="end" dominantBaseline="middle" className="fill-muted text-xs">
              {decimal(tick)}
            </text>
          </g>
        ))}
        <text x={PAD.left} y={HEIGHT - 5} className="fill-muted text-xs">
          {shortDate(start)}
        </text>
        <text x={WIDTH - PAD.right} y={HEIGHT - 5} textAnchor="end" className="fill-muted text-xs">
          {shortDate(keyToTime(to))}
        </text>
        {active && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-muted" strokeWidth={1} />}
        {points.map((p) => (
          <circle
            key={p.date}
            cx={x(p)}
            cy={y(p.weight)}
            r={p === active ? 5 : 4}
            strokeWidth={2}
            className="fill-chart-neutral stroke-surface"
          />
        ))}
        <path d={path} fill="none" className="stroke-chart" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  )
}
