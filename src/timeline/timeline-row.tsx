"use client"

import { useCallback } from "react"

import { clsx as cn } from "clsx"

import { scrollToReadingLine } from "./dom"
import type { MathEvent } from "./events"
import { STATUS } from "./status"

function dotStyle(event: MathEvent): React.CSSProperties {
  return { background: STATUS[event.status].hex }
}

function titleTone(isActive: boolean, isPast: boolean): string {
  if (isActive) {
    return "text-foreground"
  }
  return isPast ? "text-reading" : "text-muted-foreground"
}

/** One stop on the rail: its phase header (if it opens a phase), date and title. */
function TimelineRow({ event, index, activeIndex }: { event: MathEvent; index: number; activeIndex: number }) {
  const isActive = index === activeIndex
  const isPast = index <= activeIndex
  const jump = useCallback(() => {
    scrollToReadingLine(event.id)
  }, [event.id])

  return (
    <div>
      {event.phase ? (
        <p className={cn("mb-1 pl-5 font-code text-micro font-bold uppercase tracking-[0.18em] text-muted-foreground", index === 0 ? "mt-0" : "mt-4")}>
          {event.phase}
        </p>
      ) : null}
      <button
        type="button"
        onClick={jump}
        aria-current={isActive}
        className={cn(
          "relative w-full rounded-sm py-1 pl-4 pr-2 text-left transition-colors",
          isActive ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.03]",
        )}
      >
        <span
          aria-hidden
          className={cn("absolute left-[1px] top-[11px] h-[7px] w-[7px] rounded-full transition-opacity", isPast ? "opacity-100" : "opacity-35")}
          style={dotStyle(event)}
        />
        <span className={cn("block font-code text-micro uppercase tracking-wider", isActive ? "text-foreground" : "text-muted-foreground")}>
          {event.date}
        </span>
        <span className={cn("block text-xs font-medium leading-snug", titleTone(isActive, isPast))}>{event.title}</span>
      </button>
    </div>
  )
}

export { TimelineRow }
