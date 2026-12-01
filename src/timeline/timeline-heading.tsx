import { CHART_SECTION } from "./bingo"
import { BingoGlossary } from "./bingo-glossary"
import { MATH_EVENTS } from "./events"

/** What each phase of the timeline is, said once where the phase begins. */
const PHASES: Record<string, string> = {
  "Before the machines": "A century in which open problems fell at the pace of people.",
  "Machines that check": "The old discoveries. People found the arguments; computers checked what nobody could check by hand.",
  "Machines that search": "Language models start proposing candidates, and a checker throws the wrong ones away.",
  "Machines that prove": "The new discoveries. Each gets the same card: why it is hard, what it means, how it was done, what changes.",
  "What it means": "What a checked proof is worth, and what the same capability did outside mathematics.",
}

const PHASE_NAMES = Object.keys(PHASES)

function PhaseBanner({ phase }: { phase: string }) {
  return (
    <div className="mb-2 mt-24 rounded-2xl border border-border bg-card/60 px-6 py-7 backdrop-blur">
      <p className="font-code text-micro uppercase tracking-[0.2em] text-muted-foreground">
        Part {PHASE_NAMES.indexOf(phase) + 1} of {PHASE_NAMES.length}
      </p>
      <p className="mt-1 font-sentient text-4xl font-semibold leading-tight text-foreground">{phase}</p>
      <p className="mt-2 max-w-prose text-body text-muted-foreground">{PHASES[phase]}</p>
    </div>
  )
}

/**
 * A dated section heading. The layout marks the one being read with
 * `data-active` (use-reading-position.ts), which lights its accent bar and date.
 */
function TimelineHeading({ id, title, date }: { id: string; title: string; date: string }) {
  const phase = MATH_EVENTS.find((event) => event.id === id)?.phase
  const opensPhase = phase !== undefined && phase in PHASES
  return (
    <>
      {opensPhase ? <PhaseBanner phase={phase} /> : null}
      <header
        id={id}
        className={`group/stop relative mb-5 scroll-mt-32 border-t border-border/60 pt-8 transition-colors data-[active=true]:border-foreground/40 ${opensPhase ? "mt-8" : "mt-16"}`}
      >
        <span aria-hidden className="absolute -left-3 bottom-0 top-8 w-0.5 rounded-full bg-teal-400 opacity-0 transition-opacity duration-300 group-data-[active=true]/stop:opacity-100 md:-left-4" />
        <p className="font-code text-sm uppercase tracking-wider text-muted-foreground transition-colors group-data-[active=true]/stop:text-teal-600 dark:group-data-[active=true]/stop:text-teal-300">{date}</p>
        <h1 className="mt-1 font-sentient text-3xl font-semibold">{title}</h1>
      </header>
      {id === CHART_SECTION && <BingoGlossary />}
    </>
  )
}

export { TimelineHeading }
