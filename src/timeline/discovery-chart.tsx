"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { clsx as cn } from "clsx"

import { SOLVED_SINCE_1880 } from "./figure-data"
import { MATH_EVENTS, PROBLEM_FORMULAS, problemAnchor } from "./events"
import { noop, prefersReducedMotion, scrollToReadingLine } from "./dom"

const [FIRST] = SOLVED_SINCE_1880
const LAST = SOLVED_SINCE_1880[SOLVED_SINCE_1880.length - 1]
const [beforePrevious, previous] = SOLVED_SINCE_1880.slice(-3)
const lastGain = LAST.solved - previous.solved
const projected = Math.round((LAST.solved + lastGain ** 2 / (previous.solved - beforePrevious.solved)) / 10) * 10

function axes(endYear: number, count: number) {
  return {
    x: (date: number) => 31 + 284 * (date - FIRST.year) / Math.max(1, endYear - FIRST.year),
    y: (solved: number) => 89 - 80 * solved / Math.max(1, count),
  }
}

function observationsAt(year: number, includeLatest: boolean) {
  return SOLVED_SINCE_1880.filter((point) => point.year <= year && (point !== LAST || includeLatest))
}

/** Reveal just the new interval, including its neon overlay and endpoint. */
function useLineReveal(endYear: number, todayYear: number) {
  const ink = useRef<SVGGElement>(null)
  const previousYear = useRef<number>(FIRST.year)
  useLayoutEffect(() => {
    const start = previousYear.current
    previousYear.current = endYear
    if (start >= endYear || !ink.current || prefersReducedMotion()) {
      return noop
    }
    const remaining = 100 * (320 - axes(todayYear, 1).x(start)) / 320
    const draw = ink.current.animate([
      { clipPath: `inset(-10% ${remaining}% -10% -5%)` },
      { clipPath: `inset(-10% ${100 * (315 - axes(todayYear, 1).x(endYear)) / 320}% -10% -5%)` },
      ], { duration: 1100, easing: "ease-in-out" })
    return () => draw.cancel()
  }, [endYear, todayYear])
  return ink
}

/** Pulse once for an actual increase since the previous displayed observation. */
function useCountPulse(count: number, projection: boolean) {
  const lastDisplayed = useRef(count)
  const label = useRef<HTMLSpanElement>(null)
  const glow = useRef<SVGPolylineElement>(null)
  useEffect(() => {
    const gain = count - lastDisplayed.current
    lastDisplayed.current = count
    if (projection || gain <= 0 || !label.current || !glow.current) {
      return noop
    }
    label.current.textContent = `+${gain}`
    const reduced = prefersReducedMotion()
    const rise = label.current.animate([
      { opacity: 1, transform: reduced ? "none" : "translateY(3px) scale(.92)", offset: 0 },
      { opacity: 1, transform: reduced ? "none" : "translateY(0) scale(1.04)", offset: 0.2 },
      { opacity: 1, offset: 0.65 },
      { opacity: 0, transform: reduced ? "none" : "translateY(-4px)" },
    ], 1450)
    const flash = reduced ? null : glow.current.animate([{ opacity: 0.95 }, { opacity: 0 }], 1450)
    return () => {
      rise.cancel()
      flash?.cancel()
    }
  }, [count, projection])
  return { label, glow }
}

const FORMULA_DELAYS = ["", "motion-safe:[animation-delay:140ms]", "motion-safe:[animation-delay:280ms]"]

/** A plain click scrolls to the card; a modified one keeps the browser's own behaviour for the link. */
function followFormula(event: React.MouseEvent<HTMLAnchorElement>): void {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
    return
  }
  event.preventDefault()
  event.currentTarget.closest("details")?.removeAttribute("open")
  scrollToReadingLine(decodeURIComponent(event.currentTarget.hash.slice(1)))
}

/** The latest formulas on the record; the one the article is on is lit and each links to its card. */
function DiscoveryFormulas({ activeIndex, activeProblems }: { activeIndex: number; activeProblems: readonly string[] }) {
  const recent = MATH_EVENTS.slice(0, activeIndex + 1).flatMap((event) =>
    (event.results ?? []).map((problem) => ({
      formula: PROBLEM_FORMULAS[problem.name],
      name: problem.name,
      title: event.title,
      date: event.date,
      anchor: `user-content-${problemAnchor(event.id, problem)}`,
    })),
  ).slice(-3)
  return (
    <div aria-label="Recent timeline formulas" className="flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 font-serif text-sm text-teal-200">
      {recent.map((entry, index) => (
        <a key={entry.anchor} href={`#${entry.anchor}`} title={`${entry.title} · ${entry.date}`} aria-label={`${entry.title}: ${entry.formula}`}
          data-reading={activeProblems.includes(entry.name)} onClick={followFormula}
          className={cn("rounded px-1 hover:text-white data-[reading=true]:bg-teal-300/15 data-[reading=true]:text-white data-[reading=true]:ring-1 data-[reading=true]:ring-teal-300/60 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:fill-mode-backwards motion-safe:duration-500", FORMULA_DELAYS[index])}>
          {entry.formula}
        </a>
      ))}
    </div>
  )
}

/** The stop the article is on, named on the chart so the two read as one. */
function NowReading({ activeIndex }: { activeIndex: number }) {
  const event = MATH_EVENTS[activeIndex]
  if (!event) {
    return null
  }
  return (
    <p className="truncate font-code text-micro text-orange-200">
      <span aria-hidden className="mr-1.5 inline-block size-1.5 rounded-full bg-orange-300 align-middle motion-safe:animate-pulse" />
      {event.date} · {event.title}
    </p>
  )
}

function snapshot(year: number, includeLatest: boolean, todayYear: number) {
  const observations = observationsAt(year, includeLatest)
  const latest = observations.at(-1) ?? FIRST
  const projection = year > LAST.year
  const endYear = Math.min(year, todayYear)
  const count = projection ? projected : latest.solved
  return { observations, latest, projection, endYear, count, ...axes(todayYear, latest.solved) }
}

function AxisLabels({ solved, todayLabel }: { solved: number; todayLabel: string }) {
  return (
        <g fill="#a1a1aa" fontSize="8" fontFamily="monospace">
          <text transform="translate(7 50) rotate(-90)" textAnchor="middle">Solved</text>
          <text x="26" y="91" textAnchor="end">0</text>
          {solved > 0 && <text x="26" y="12" textAnchor="end">{solved}</text>}
          <text x="31" y="102">{FIRST.year}</text>
          <text x="315" y="102" textAnchor="end">Today · {todayLabel}</text>
          <text x="173" y="102" textAnchor="middle">Year</text>
        </g>
  )
}

function chartDate() {
  const today = new Date()
  const todayYear = today.getUTCFullYear()
  const todayLabel = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
  const nextMidnight = today.setUTCHours(24, 0, 0, 0)
  return { todayYear, todayLabel, nextMidnight }
}

function useChartDate() {
  const [date, setDate] = useState(chartDate)
  useEffect(() => {
    const timer = globalThis.setTimeout(() => { setDate(chartDate()) }, date.nextMidnight - Date.now())
    return () => { globalThis.clearTimeout(timer) }
  }, [date.nextMidnight])
  return date
}

/** Show the last available snapshot as the reader moves through the timeline. */
interface ChartProps {
  year: number
  includeLatest: boolean
  activeIndex?: number
  /** Problems the article is on, to light their formulas. */
  activeProblems?: readonly string[]
  className?: string
}

function DiscoveryChart({ year, includeLatest, activeIndex = -1, activeProblems = [], className }: ChartProps) {
  const { todayYear, todayLabel } = useChartDate()
  const { observations, latest, projection, endYear, count, x, y } = snapshot(year, includeLatest, todayYear)
  const shade = useId()
  const ink = useLineReveal(endYear, todayYear)
  const { label, glow } = useCountPulse(count, projection)
  const coords = (point: typeof latest) => `${x(point.year)},${y(point.solved)}`
  const aiEra = latest.year >= 2025
  const caption = projection ? "projected if growth repeats" : `recorded by ${latest.year === LAST.year ? "Nov 26, " : ""}${latest.year}`

  return (
    <section aria-label="Open problems solved" className={cn("overflow-hidden rounded-xl bg-black px-4 py-3 text-white", className)}>
      <h2 className="font-code text-micro uppercase tracking-wider text-zinc-400">
        Open problems solved · {projection ? `Projection for ${year}` : `Discovery year ${year}`}
      </h2>
      <div className="flex items-baseline gap-2">
        <strong className="font-display text-display tabular-nums">{projection ? `~${count}` : count}</strong>
        <span aria-hidden ref={label} className="self-center rounded-full bg-orange-400/15 px-1.5 py-0.5 font-code text-[11px] font-medium leading-none tabular-nums text-orange-200 opacity-0" />
        <span className="ml-auto font-code text-micro text-zinc-400">{caption}</span>
      </div>
      <NowReading activeIndex={activeIndex} />
      <DiscoveryFormulas activeIndex={activeIndex} activeProblems={activeProblems} />
      <svg viewBox="0 0 320 108" className="h-auto w-full" role="img" aria-label={`${count} ${caption}. Discovery year ${year}. Axis ends today, ${todayLabel}.`}>
        <defs>
          <linearGradient id={shade} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={aiEra ? "#fb923c" : "#2dd4bf"} stopOpacity=".32" />
            <stop offset="100%" stopColor={aiEra ? "#fb923c" : "#2dd4bf"} stopOpacity=".02" />
          </linearGradient>
        </defs>
        <path d="M31 29H315 M31 49H315 M31 69H315" stroke="#343438" strokeDasharray="1 4" />
        <path d="M 31 9 V 89 H 315" fill="none" stroke="#858585" />
        <AxisLabels solved={latest.solved} todayLabel={todayLabel} />
        <g ref={ink}>
          <polygon points={`31,89 ${observations.map((point) => coords(point)).join(" ")} ${x(latest.year)},89`} fill={`url(#${shade})`} />
          <polyline ref={glow} points={observations.map((point) => coords(point)).join(" ")} fill="none" stroke={aiEra ? "#ff8f36" : "#5effdc"} strokeWidth="6" className="opacity-0 blur-[3px]" />
          <polyline points={observations.map((point) => coords(point)).join(" ")} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" />
          {aiEra && <polyline points={observations.filter((point) => point.year >= 2024).map((point) => coords(point)).join(" ")} fill="none" stroke="#ff8f36" strokeWidth="2.6" />}
          <text x={Math.min(302, Math.max(45, x(endYear)))} y="7" textAnchor="middle" fontSize="7" fill="#e4e4e7">{endYear}</text>
          <line x1={x(endYear)} x2={x(endYear)} y1="9" y2="89" stroke="#a1a1aa" strokeDasharray="2 3" />
          <circle cx={x(latest.year)} cy={y(latest.solved)} r="3" fill={aiEra ? "#ffaf63" : "#baffef"} />
        </g>
      </svg>
      {aiEra && <p className="text-right font-code text-[10px] text-orange-300">━ AI era · 2025 onward</p>}
    </section>
  )
}

export { DiscoveryChart }
