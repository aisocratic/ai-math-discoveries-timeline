"use client"

import { useEffect, useRef } from "react"

import { clsx as cn } from "clsx"

import { MATH_EVENTS } from "./events"
import { TimelineRow } from "./timeline-row"

const LINE_START: React.CSSProperties = { height: 0 }
/** From the top of a row to the centre of its dot. */
const DOT_OFFSET = 14
const CENTRE_SLACK = 8

/**
 * Runs the progress line down to the active row and keeps that row centred in
 * the rail's own scroll box. Read from the DOM and written straight back:
 * nothing here needs a render. The scroll is instant, not smooth, because a
 * smooth scroll on a nested box is cancelled by the page scroll that caused it.
 */
function syncRail(nav: HTMLElement, line: HTMLElement, active: HTMLElement | null): void {
  if (!active) {
    line.style.height = "0px"
    return
  }
  const navRect = nav.getBoundingClientRect()
  const rect = active.getBoundingClientRect()
  const offset = rect.top - navRect.top - navRect.height / 2 + rect.height / 2
  line.style.height = `${rect.top - navRect.top + nav.scrollTop + DOT_OFFSET}px`
  if (Math.abs(offset) > CENTRE_SLACK) {
    nav.scrollBy({ top: offset })
  }
}

/**
 * The article's sections as a dated spine. The active row is owned by the
 * layout, so the ledger beside it follows the same position.
 */
function MathTimeline({ activeIndex, className }: { activeIndex: number; className?: string }) {
  const navRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const nav = navRef.current
    const line = lineRef.current
    if (nav && line) {
      syncRail(nav, line, nav.querySelectorAll<HTMLElement>("button").item(activeIndex))
    }
  }, [activeIndex])

  return (
    <nav
      ref={navRef}
      aria-label="Timeline"
      // Hidden overflow, not auto: a scrollable rail swallows the wheel when
      // the pointer crosses it, and the page (which is what moves the rail)
      // stops. It still accepts the programmatic scroll in syncRail.
      className={cn("relative overflow-hidden px-1", className)}
    >
      <div className="relative">
        <div className="absolute bottom-1 left-[4px] top-1 w-px bg-border" />
        <div ref={lineRef} className="absolute left-[4px] top-1 w-px bg-foreground/50 transition-[height] duration-300" style={LINE_START} />
        {MATH_EVENTS.map((event, index) => (
          <TimelineRow key={event.id} event={event} index={index} activeIndex={activeIndex} />
        ))}
      </div>
    </nav>
  )
}

export { MathTimeline }
