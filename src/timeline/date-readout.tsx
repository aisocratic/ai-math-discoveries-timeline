import { clsx as cn } from "clsx"

import type { MathEvent } from "./events"
import { STATUS } from "./status"

const YEAR_LAST = /^(.*?),?\s*(\d{4})$/u

/** "Nov 20, 2026" → "Nov 20" over "2026"; "1998 to 2023" → "1998 to" over "2023"; "Analysis" → over the stop's year. */
function splitDate(event: MathEvent): { lead: string; year: string } {
  const match = YEAR_LAST.exec(event.date)
  return match ? { lead: match[1], year: match[2] } : { lead: event.date, year: String(event.year) }
}

function dotStyle(event: MathEvent): React.CSSProperties {
  return { background: STATUS[event.status].hex }
}

/**
 * The date of the section being read, set large: the reader's place in time.
 * It heads the timeline rail and changes with the highlighted row below it.
 */
function DateReadout({ event, className }: { event: MathEvent | undefined; className?: string }) {
  if (!event) {
    return (
      <div className={cn("pl-1", className)}>
        <p className="font-code text-micro uppercase tracking-[0.18em] text-muted-foreground">You are at</p>
        <p className="font-display text-4xl leading-none tabular-nums text-muted-foreground xl:text-5xl">1880</p>
      </div>
    )
  }
  const { lead, year } = splitDate(event)
  return (
    <div className={cn("pl-1", className)} aria-label={`Reading: ${event.date}, ${event.title}`}>
      <p className="flex items-center gap-1.5 font-code text-micro uppercase tracking-[0.18em] text-muted-foreground">
        <span aria-hidden className="size-1.5 rounded-full" style={dotStyle(event)} />
        You are at
      </p>
      <div key={event.id} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300">
        <p className="mt-1 min-h-5 font-code text-sm font-bold uppercase tracking-wider text-foreground">{lead}</p>
        <p className="font-display text-4xl leading-none tabular-nums text-foreground xl:text-5xl">{year}</p>
        <p className="mt-1.5 text-xs font-medium leading-snug text-muted-foreground">{event.title}</p>
      </div>
    </div>
  )
}

export { DateReadout }
