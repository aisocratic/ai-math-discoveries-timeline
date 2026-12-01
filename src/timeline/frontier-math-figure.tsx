"use client"

import type { CSSProperties } from "react"

import { FRONTIER_TIER_4, FRONTIER_TIERS_1_3 } from "./figure-data"
import { FigureFrame } from "./figure-frame"
import { STATUS } from "./status"
import { useInView } from "./use-in-view"

type ScorePoint = (typeof FRONTIER_TIER_4)[number]

const PLOT = { width: 640, height: 300, left: 44, right: 600, top: 16, bottom: 258, from: 2024.8, to: 2027 }
const YEAR_TICKS = [2025, 2026, 2027]
const SCORE_TICKS = [25, 50, 75, 100]
const LAUNCH = { when: 2024.85, score: 2 }
const TIERS_1_3_HEX = STATUS.refereed.hex
const TIER_4_HEX = STATUS.claimed.hex
const TOP_SCORE = 100
/** How far past the last record the line runs, in years. */
const TAIL_YEARS = 0.1

function plotX(when: number): number {
  return PLOT.left + ((when - PLOT.from) / (PLOT.to - PLOT.from)) * (PLOT.right - PLOT.left)
}

function plotY(score: number): number {
  return PLOT.bottom - (score / TOP_SCORE) * (PLOT.bottom - PLOT.top)
}

/** A record line: flat until the next model, then a step up. */
function stepPath(points: readonly ScorePoint[]): string {
  const steps = points.map((point, index) => {
    const x = plotX(point.when).toFixed(1)
    const y = plotY(point.score).toFixed(1)
    return index === 0 ? `M ${x} ${y}` : `H ${x} V ${y}`
  })
  const last = points.at(-1)
  return `${steps.join(" ")} H ${plotX((last?.when ?? PLOT.from) + TAIL_YEARS).toFixed(1)}`
}

function drawStyle(delay: number): CSSProperties {
  return { transition: `stroke-dashoffset 2.2s ease-out ${delay}s` }
}

function fadeStyle(seen: boolean, delay: number): CSSProperties {
  return { opacity: seen ? 1 : 0, transition: `opacity 0.4s ease-out ${delay}s` }
}

function swatch(hex: string): CSSProperties {
  return { background: hex }
}

function Axes() {
  return (
    <>
      <line x1={PLOT.left} y1={PLOT.bottom} x2={PLOT.right} y2={PLOT.bottom} className="stroke-border" />
      {SCORE_TICKS.map((score) => (
        <g key={score}>
          <line x1={PLOT.left} y1={plotY(score)} x2={PLOT.right} y2={plotY(score)} className="stroke-border" strokeDasharray="2 5" />
          <text x={PLOT.left - 8} y={plotY(score) + 4} textAnchor="end" className="fill-muted-foreground font-code" fontSize={11}>
            {score}
          </text>
        </g>
      ))}
      {YEAR_TICKS.map((year) => (
        <text key={year} x={plotX(year)} y={PLOT.bottom + 20} textAnchor="middle" className="fill-muted-foreground font-code" fontSize={11}>
          {year}
        </text>
      ))}
      <circle cx={plotX(LAUNCH.when)} cy={plotY(LAUNCH.score)} r={3.5} className="fill-muted-foreground" />
      <text x={plotX(LAUNCH.when) + 8} y={plotY(LAUNCH.score) - 8} className="fill-muted-foreground font-code" fontSize={11}>
        launch: under 2%
      </text>
    </>
  )
}

interface RecordLineProps {
  points: readonly ScorePoint[]
  hex: string
  seen: boolean
  delay: number
}

function RecordLine({ points, hex, seen, delay }: RecordLineProps) {
  const last = points.at(-1)
  const top = last?.score ?? 0
  return (
    <g>
      <path d={stepPath(points)} fill="none" stroke={hex} strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={seen ? 0 : 1} style={drawStyle(delay)} />
      {points.map((point) => (
        <circle key={point.model} cx={plotX(point.when)} cy={plotY(point.score)} r={3} fill={hex} style={fadeStyle(seen, delay + 1.6)}>
          <title>{`${point.model}: ${point.score}%`}</title>
        </circle>
      ))}
      <text x={PLOT.right + 4} y={plotY(top) + (top === TOP_SCORE ? -2 : 12)} fill={hex} className="font-code" fontSize={11} style={fadeStyle(seen, delay + 2)}>
        {`${top}%`}
      </text>
    </g>
  )
}

function Legend() {
  return (
    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-code text-micro text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2 w-2 rounded-full" style={swatch(TIERS_1_3_HEX)} />
        Tiers 1 to 3
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2 w-2 rounded-full" style={swatch(TIER_4_HEX)} />
        Tier 4, the hardest
      </span>
    </p>
  )
}

/** FrontierMath, from a benchmark built to last to a saturated one. */
function FrontierMathFigure() {
  const [ref, seen] = useInView<HTMLDivElement>()

  return (
    <FigureFrame
      title="FrontierMath: under 2% to saturated in 22 months"
      caption="Best score by model release date, from Epoch AI's benchmark data, on the corrected problem set of June 2026 (earlier models were re-run on it). The launch figure is on the original set. Hover a point for the model."
    >
      <div ref={ref}>
        <svg viewBox={`0 0 ${PLOT.width} ${PLOT.height}`} className="h-auto w-full" role="img" aria-label="FrontierMath record scores rising to 95 and 100 percent by late 2026">
          <Axes />
          <RecordLine points={FRONTIER_TIERS_1_3} hex={TIERS_1_3_HEX} seen={seen} delay={0} />
          <RecordLine points={FRONTIER_TIER_4} hex={TIER_4_HEX} seen={seen} delay={0.5} />
        </svg>
        <Legend />
      </div>
    </FigureFrame>
  )
}

export { FrontierMathFigure }
