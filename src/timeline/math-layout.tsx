"use client"

import type { ReactNode } from "react"

import { DateReadout } from "./date-readout"
import { DISCOVERIES, findDiscovery } from "./discoveries"
import { DiscoveryChart } from "./discovery-chart"
import { MATH_EVENTS } from "./events"
import { ProblemMatrix } from "./problem-matrix"
import { MathTimeline } from "./math-timeline"
import { useMarkActive, useReadingPosition } from "./use-reading-position"
import type { ReadingPosition } from "./use-reading-position"

const FIRST_YEAR = 1880
const EVENT_IDS = MATH_EVENTS.map((event) => event.id)
const CARD_IDS = DISCOVERIES.map((discovery) => discovery.id)
// The source’s final observation is dated November 26, 2026.
const LAST_OBSERVATION_INDEX = EVENT_IDS.indexOf("november-26-2026-a-chart-of-hypothetical-breakthroughs")

/** Each dated section gets room and a hairline: this is a timeline. */
const SECTION_RHYTHM =
  "[&_.markdown-content>h1]:mt-24 [&_.markdown-content>h1]:border-t [&_.markdown-content>h1]:border-border/60 [&_.markdown-content>h1]:pt-10 [&_.markdown-content>h1:first-of-type]:mt-0 [&_.markdown-content>h1:first-of-type]:border-t-0 [&_.markdown-content>h1:first-of-type]:pt-0"

/**
 * The problems being read about: the one on the card the reader has reached,
 * or every problem the section covers while they are still above its cards.
 */
function activeProblems({ section, card }: ReadingPosition): readonly string[] {
  const reading = card ? findDiscovery(card) : undefined
  if (reading) {
    return [reading.result.name]
  }
  return (MATH_EVENTS[section]?.results ?? []).map((result) => result.name)
}

interface PanelProps {
  position: ReadingPosition
  problems: readonly string[]
  className?: string
}

/** The chart and the bingo card, driven by the same position. */
function RecordPanels({ position, problems, className }: PanelProps) {
  const { section } = position
  return (
    <>
      <DiscoveryChart
        activeIndex={section}
        activeProblems={problems}
        year={MATH_EVENTS[section]?.year ?? FIRST_YEAR}
        includeLatest={section >= LAST_OBSERVATION_INDEX}
        className={className}
      />
      <ProblemMatrix activeIndex={section} activeProblems={problems} />
    </>
  )
}

/** The rail, folded into the column on narrow screens. */
function MobileRail({ position, problems }: PanelProps) {
  const event = MATH_EVENTS[position.section]
  return (
    <div className="sticky top-16 z-10 mb-6 flex items-start gap-2 lg:hidden">
      <details className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2">
        <summary className="cursor-pointer truncate font-code text-micro font-bold uppercase tracking-[0.14em] text-foreground">
          {event ? `${event.date} · ${event.title}` : `Timeline: ${MATH_EVENTS.length} stops`}
        </summary>
        <MathTimeline activeIndex={position.section} className="mt-3 max-h-[60vh]" />
      </details>
      <details className="shrink-0 rounded-lg border border-border bg-card px-3 py-2">
        <summary className="cursor-pointer font-code text-micro font-bold uppercase tracking-[0.14em] text-foreground">Bingo</summary>
        <div className="absolute inset-x-0 top-full mt-1 max-h-[70dvh] overflow-y-auto shadow-lg">
          <RecordPanels position={position} problems={problems} />
        </div>
      </details>
    </div>
  )
}

/**
 * Article in the middle, the dated spine on the left, the record on the right.
 * One reading position drives all of it: the date and the highlighted row on
 * the spine, the year on the chart, the lit square on the bingo card, and the
 * heading and discovery card marked in the article itself. Clicking a row or a
 * square scrolls the article, and the article's position moves everything else.
 */
function MathLayout({ children }: { children: ReactNode }) {
  const position = useReadingPosition(EVENT_IDS, CARD_IDS)
  const problems = activeProblems(position)
  useMarkActive(EVENT_IDS[position.section])
  useMarkActive(position.card)

  return (
    <div className="mx-auto flex max-w-[1720px] gap-4 px-4 md:px-6 xl:gap-6">
      <aside aria-label="Article timeline" className="hidden w-32 shrink-0 lg:block xl:w-40">
        <div className="sticky top-6 my-6 flex h-[calc(100dvh-3rem)] flex-col">
          <DateReadout event={MATH_EVENTS[position.section]} className="mb-3 shrink-0 border-b border-border/60 pb-3" />
          <MathTimeline activeIndex={position.section} className="min-h-0 flex-1" />
        </div>
      </aside>
      <article className="min-w-0 flex-1 py-8">
        <MobileRail position={position} problems={problems} />
        <div className={SECTION_RHYTHM}>{children}</div>
      </article>
      <aside aria-label="Discovery chart and bingo card" className="hidden w-[21rem] shrink-0 lg:block xl:w-[26rem]">
        <div className="sticky top-3 py-3">
          <RecordPanels position={position} problems={problems} className="mb-2" />
        </div>
      </aside>
    </div>
  )
}

export { MathLayout }
