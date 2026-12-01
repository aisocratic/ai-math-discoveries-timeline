import { ArrowUpRight } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip"

import { baselineStatus, SOURCE, STOPS, TIERS, OTHER_PROBLEMS, describe, topicId } from "./bingo"
import { scrollToReadingLine } from "./dom"
import { cardId, findDiscovery } from "./discoveries"
import { MATH_EVENTS } from "./events"
import { Ledger } from "./ledger"

function cellAt(name: Parameters<typeof describe>[0], activeIndex: number) {
  const stops = STOPS.filter((stop) => stop.problem.name === name)
  const reached = stops.findLast((stop) => stop.index <= activeIndex)
  const destination = reached ?? stops.at(0)
  // The square opens the card that explains the problem; later stops are one-line updates to it.
  const explained = stops.find((stop) => findDiscovery(cardId(stop.section, stop.problem))?.card.kind === "full") ?? destination
  const id = explained ? cardId(explained.section, explained.problem) : topicId(name)
  const { formula, question } = describe(name)
  const solution = stops.findLast((stop) => stop.index <= activeIndex && Boolean(stop.problem.solvedYear))
  const solved = solution?.problem.solvedYear
  const detail = reached?.problem
  return { reached, destination, id, formula, question, solution, solved, detail }
}

/** Scrolls the article to a problem's card; the article's position then lights everything else. */
function goTo(id: string, link: HTMLElement): void {
  link.closest("details")?.removeAttribute("open")
  scrollToReadingLine(id)
}

interface CellProps {
  name: Parameters<typeof describe>[0]
  activeIndex: number
  /** The article is on this problem right now. */
  reading: boolean
}

function ProblemCell({ name, activeIndex, reading }: CellProps) {
  const { reached, destination, id, formula, question, solution, solved, detail } = cellAt(name, activeIndex)
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a href={`#${id}`} data-solved={Boolean(solved)} data-reading={reading} aria-current={reading ? "location" : undefined} aria-label={[name, solved && `Solved in ${solved}`, detail?.result, detail?.duration].filter(Boolean).join(" · ")}
          className="relative flex min-w-0 flex-col items-center justify-center gap-1 overflow-hidden bg-zinc-900 px-0.5 py-1.5 text-center text-white hover:bg-zinc-700 focus-visible:z-10 focus-visible:outline-teal-300 data-[solved=true]:bg-zinc-800 data-[reading=true]:z-10 data-[reading=true]:bg-teal-950 data-[reading=true]:outline data-[reading=true]:outline-2 data-[reading=true]:-outline-offset-2 data-[reading=true]:outline-teal-300"
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) { return }
            event.preventDefault()
            goTo(id, event.currentTarget)
          }}>
          <span className="max-w-full break-words font-serif text-[clamp(10px,0.95vw,17px)] leading-tight">{formula}</span>
          <span className="text-[9px] leading-tight">{name}</span>
          {solved ? <span className="font-code text-[8px] text-teal-200">✓ {solution?.problem.scope} {solved}</span> : detail?.scope && <span className="text-[8px] text-amber-200">{detail.scope}</span>}
          {solved && <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(44deg,transparent_47%,#ef4444_48%,#ef4444_52%,transparent_53%),linear-gradient(-44deg,transparent_47%,#ef4444_48%,#ef4444_52%,transparent_53%)] opacity-70" />}
        </a>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-64">
        <strong className="block">{name}{solved && ` · Solved in ${solved}`}</strong>
        {question} {solution && solution !== reached && <span className="block">{solution.date} · {solution.problem.result}</span>} {reached && <span className="block">{reached.date}</span>} {detail ? [detail.result, detail.duration].filter(Boolean).join(" · ") : baselineStatus(name, Boolean(destination))}
        {detail?.source && <a className="block underline" href={detail.source}>Proof record</a>}
      </TooltipContent>
    </Tooltip>
  )
}

function ProblemMatrix({ activeIndex, activeProblems = [] }: { activeIndex: number; activeProblems?: readonly string[] }) {
  return (
    <section aria-label="Problem bingo" className="rounded-xl bg-black p-2.5 text-white">
      <div className="relative mb-2 flex items-center gap-2">
        <h2 className="mr-auto font-code text-xs font-bold uppercase tracking-wider">Problem bingo</h2>
        <details>
          <summary className="cursor-pointer rounded px-1 text-xs text-zinc-300 hover:text-white">Legend</summary>
          <div className="absolute inset-x-0 top-full z-10 mt-1 rounded-lg bg-zinc-900 p-3 shadow-xl">
            <p className="mb-2 text-xs text-white"><span className="text-teal-300">▢</span> The problem the article is on. <span className="text-red-400">✕</span> Solved by this point in the timeline. Amber labels give the scope of partial results.</p>
            <Ledger passed={MATH_EVENTS.slice(0, activeIndex + 1)} />
          </div>
        </details>
        <a href={SOURCE} aria-label="Original bingo card on X" title="Original bingo card on X" className="text-zinc-400 hover:text-white"><ArrowUpRight className="size-4" /></a>
      </div>
      <div className="space-y-px overflow-hidden rounded bg-black">
        {TIERS.map((tier) => (
          <div key={tier.label} className="grid min-h-10 grid-cols-6 gap-px bg-zinc-950">
            <strong className={`flex items-center justify-center px-1 text-center text-[9px] leading-tight text-black ${tier.color}`}>{tier.label}</strong>
            {tier.topics.map((name) => <ProblemCell key={name} name={name} activeIndex={activeIndex} reading={activeProblems.includes(name)} />)}
          </div>
        ))}
      </div>
      <h3 className="mb-1 mt-2 font-code text-[9px] uppercase tracking-wider text-zinc-400">Other timeline problems</h3>
      <div className="grid grid-cols-6 gap-px overflow-hidden rounded">
        {OTHER_PROBLEMS.map((name) => <ProblemCell key={name} name={name} activeIndex={activeIndex} reading={activeProblems.includes(name)} />)}
      </div>
    </section>
  )
}

export { ProblemMatrix }
