import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { t } from '../../lib/i18n.ts'
import { chartAxis } from '../../lib/progress.ts'

export type ChartPoint = { value: number; label: string; detail: string }

type LineChartProps = {
  points: ChartPoint[]
  formatValue: (value: number) => string
  /** Axis labels: the number alone, the unit is in the chart title. */
  formatTick: (value: number) => string
  /** Read out instead of the picture. */
  summary: string
}

const WIDTH = 320
const HEIGHT = 180
const PAD = { left: 40, right: 12, top: 14, bottom: 26 }

/**
 * One series over sessions, evenly spaced so a busy week does not squash the line. Tap or drag (or use
 * the arrow keys) to read a session; the session list below the chart is the table view.
 */
export function LineChart({ points, formatValue, formatTick, summary }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null)
  const { min, max, ticks } = chartAxis(points.map((p) => p.value))
  const plotWidth = WIDTH - PAD.left - PAD.right
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (points.length === 1 ? plotWidth / 2 : (i / (points.length - 1)) * plotWidth)
  const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * plotHeight
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')

  function pick(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const svgX = ((event.clientX - box.left) / box.width) * WIDTH
    const nearest = points.reduce((best, _, i) => (Math.abs(x(i) - svgX) < Math.abs(x(best) - svgX) ? i : best), 0)
    setActive(nearest)
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = event.key === 'ArrowLeft' ? -1 : 1
    setActive((current) => Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + (current === null ? 0 : step))))
  }

  const shown = active === null ? null : points[active]

  return (
    <div>
      <div className="flex min-h-11 flex-col justify-end" aria-live="polite">
        {shown ? (
          <p>
            <span className="font-semibold">
              {shown.label}: {formatValue(shown.value)}
            </span>
            <span className="text-muted"> ({shown.detail})</span>
          </p>
        ) : (
          <p className="text-sm text-muted">{t('Tryck på grafen för att se ett pass.')}</p>
        )}
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={summary}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={pick}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' || event.buttons > 0) pick(event)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setActive(null)
        }}
        className="w-full touch-pan-y rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-plate-yellow"
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(v)} y2={y(v)} className="stroke-line" strokeWidth={1} />
            <text x={PAD.left - 6} y={y(v)} textAnchor="end" dominantBaseline="middle" className="fill-muted text-xs">
              {formatTick(v)}
            </text>
          </g>
        ))}
        <text x={x(0)} y={HEIGHT - 6} textAnchor={points.length === 1 ? 'middle' : 'start'} className="fill-muted text-xs">
          {points[0]?.label}
        </text>
        {points.length > 1 && (
          <text x={x(points.length - 1)} y={HEIGHT - 6} textAnchor="end" className="fill-muted text-xs">
            {points.at(-1)?.label}
          </text>
        )}
        {active !== null && (
          <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-muted" strokeWidth={1} />
        )}
        <path d={path} fill="none" className="stroke-chart" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(p.value)}
            r={i === active ? 6 : 4}
            className="fill-chart stroke-surface"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  )
}
