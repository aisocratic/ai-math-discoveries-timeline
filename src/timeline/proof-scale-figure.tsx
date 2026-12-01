"use client"

import type { CSSProperties } from "react"

import { PROOF_SIZES } from "./figure-data"
import { FigureFrame } from "./figure-frame"
import { STATUS } from "./status"
import { useInView } from "./use-in-view"

type ProofSize = (typeof PROOF_SIZES)[number]

const LOG_FLOOR = Math.log10(10_000)
const LOG_CEIL = Math.log10(Math.max(...PROOF_SIZES.map((row) => row.lines)))
const MILLION = 1_000_000
const THOUSAND = 1000
const MIN_BAR_PERCENT = 2
const STAGGER_S = 0.12

/** Share of the bar track a line count fills, on a log scale. */
function logShare(lines: number): number {
  return ((Math.log10(lines) - LOG_FLOOR) / (LOG_CEIL - LOG_FLOOR)) * 100
}

function formatLines(lines: number): string {
  return lines >= MILLION ? `${(lines / MILLION).toFixed(1)}M` : `${Math.round(lines / THOUSAND)}k`
}

function barStyle(row: ProofSize, seen: boolean, index: number): CSSProperties {
  return {
    width: `${Math.max(logShare(row.lines), MIN_BAR_PERCENT)}%`,
    background: STATUS.kernel.hex,
    transform: seen ? "scaleX(1)" : "scaleX(0)",
    transition: `transform 0.9s ease-out ${index * STAGGER_S}s`,
  }
}

function ProofRow({ row, index, seen }: { row: ProofSize; index: number; seen: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[15rem_1fr_3.5rem] sm:items-center sm:gap-3">
      <span className="text-body text-foreground">
        {row.name}
        <span className="block font-code text-micro text-muted-foreground">{row.when}</span>
      </span>
      <span className="h-3 overflow-hidden rounded-full bg-foreground/[0.07]">
        <span className="block h-full origin-left rounded-full" style={barStyle(row, seen, index)} />
      </span>
      <span className="font-code text-body tabular-nums text-foreground sm:text-right">{formatLines(row.lines)}</span>
    </div>
  )
}

/** How large the machine-checked proofs are, in lines of Lean. */
function ProofScaleFigure() {
  const [ref, seen] = useInView<HTMLDivElement>()

  return (
    <FigureFrame
      title="The size of a proof nobody has read"
      caption="Lines of Lean, on a logarithmic scale. Counts are from the repositories and from the independent checks linked in the text."
    >
      <div ref={ref} className="space-y-3">
        {PROOF_SIZES.map((row, index) => (
          <ProofRow key={row.name} row={row} index={index} seen={seen} />
        ))}
      </div>
    </FigureFrame>
  )
}

export { ProofScaleFigure }
